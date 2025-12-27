import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ParsedPlaylist, Channel, getAllChannelIds } from '../utils/m3uParser';
import { EPGData, calculateProgramProgress } from '../utils/epgParser';
import { fetchEPGData } from '../utils/playlistFetcher';
import { generateMockEPG } from '../data/mockData';

interface UserCredentials {
  username: string;
  expirationDate: string;
  maxConnections: number;
  status: string;
}

interface AppSettings {
  theme: 'dark' | 'light';
  autoplay: boolean;
  quality: 'auto' | 'hd' | 'sd';
}

interface AppContextType {
  playlistData: ParsedPlaylist | null;
  setPlaylistData: (data: ParsedPlaylist | null) => void;
  userCredentials: UserCredentials | null;
  setUserCredentials: (creds: UserCredentials | null) => void;
  appSettings: AppSettings;
  setAppSettings: (settings: AppSettings) => void;
  isConnected: boolean;
  setIsConnected: (connected: boolean) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  selectedChannel: Channel | null;
  setSelectedChannel: (channel: Channel | null) => void;
  favorites: Channel[];
  addToFavorites: (channel: Channel) => void;
  removeFromFavorites: (channelId: string) => void;
  isFavorite: (channelId: string) => boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filteredChannels: (channels: Channel[]) => Channel[];
  playlistUrl: string;
  setPlaylistUrl: (url: string) => void;
  // EPG State
  epgData: EPGData;
  epgLoading: boolean;
  epgError: string | null;
  refreshEPG: () => Promise<void>;
  getChannelEPG: (channelId: string) => { current: any; next: any } | null;
  getChannelProgress: (channelId: string) => number;
  epgRefreshTime: number; // Timestamp for UI refresh
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  autoplay: true,
  quality: 'auto',
};

const FAVORITES_STORAGE_KEY = '@quantum_stream_favorites';
const EPG_REFRESH_INTERVAL = 60000; // 1 minute

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [playlistData, setPlaylistDataState] = useState<ParsedPlaylist | null>(null);
  const [userCredentials, setUserCredentials] = useState<UserCredentials | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultSettings);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [favorites, setFavorites] = useState<Channel[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');
  
  // EPG State
  const [epgData, setEpgData] = useState<EPGData>({});
  const [epgLoading, setEpgLoading] = useState(false);
  const [epgError, setEpgError] = useState<string | null>(null);
  const [epgRefreshTime, setEpgRefreshTime] = useState(Date.now());
  
  const epgRefreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    loadFavorites();
  }, []);

  // Auto-refresh EPG progress bars every minute
  useEffect(() => {
    if (isConnected && Object.keys(epgData).length > 0) {
      epgRefreshIntervalRef.current = setInterval(() => {
        setEpgRefreshTime(Date.now());
      }, EPG_REFRESH_INTERVAL);
      
      return () => {
        if (epgRefreshIntervalRef.current) {
          clearInterval(epgRefreshIntervalRef.current);
        }
      };
    }
  }, [isConnected, epgData]);

  // Fetch EPG when playlist changes
  useEffect(() => {
    if (playlistData?.epgUrl) {
      fetchEPGDataAsync();
    }
  }, [playlistData?.epgUrl]);

  const fetchEPGDataAsync = async () => {
    if (!playlistData) return;
    
    setEpgLoading(true);
    setEpgError(null);
    
    try {
      // If no EPG URL or using demo mode, use mock EPG
      if (!playlistData.epgUrl || playlistData.epgUrl.includes('example.com')) {
        const mockEpgData = generateMockEPG();
        setEpgData(mockEpgData);
        console.log('Using mock EPG data:', Object.keys(mockEpgData).length, 'channels');
        setEpgLoading(false);
        return;
      }
      
      const channelIds = getAllChannelIds(playlistData);
      const result = await fetchEPGData(playlistData.epgUrl, channelIds);
      
      if (result.success && result.data) {
        setEpgData(result.data);
        console.log('EPG loaded successfully:', Object.keys(result.data).length, 'channels');
      } else {
        // Fall back to mock EPG on error
        const mockEpgData = generateMockEPG();
        setEpgData(mockEpgData);
        console.log('EPG fetch failed, using mock data');
      }
    } catch (error) {
      console.error('EPG fetch error:', error);
      // Fall back to mock EPG
      const mockEpgData = generateMockEPG();
      setEpgData(mockEpgData);
    } finally {
      setEpgLoading(false);
    }
  };

  const refreshEPG = async () => {
    await fetchEPGDataAsync();
  };

  const setPlaylistData = (data: ParsedPlaylist | null) => {
    setPlaylistDataState(data);
    // Clear EPG when playlist changes
    if (!data) {
      setEpgData({});
      setEpgError(null);
    }
  };

  const getChannelEPG = (channelId: string) => {
    return epgData[channelId] || null;
  };

  const getChannelProgress = (channelId: string): number => {
    const channelEpg = epgData[channelId];
    if (!channelEpg?.current) return 0;
    return calculateProgramProgress(channelEpg.current);
  };

  const loadFavorites = async () => {
    try {
      const storedFavorites = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const saveFavorites = async (newFavorites: Channel[]) => {
    try {
      await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  };

  const addToFavorites = (channel: Channel) => {
    setFavorites(prev => {
      if (prev.some(c => c.id === channel.id)) return prev;
      const newFavorites = [...prev, channel];
      saveFavorites(newFavorites);
      return newFavorites;
    });
  };

  const removeFromFavorites = (channelId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.filter(c => c.id !== channelId);
      saveFavorites(newFavorites);
      return newFavorites;
    });
  };

  const isFavorite = (channelId: string) => {
    return favorites.some(c => c.id === channelId);
  };

  // Filter channels based on search query
  const filteredChannels = (channels: Channel[]) => {
    if (!searchQuery.trim()) return channels;
    const query = searchQuery.toLowerCase();
    return channels.filter(channel => 
      channel.displayName.toLowerCase().includes(query) ||
      channel.name.toLowerCase().includes(query) ||
      channel.group.toLowerCase().includes(query)
    );
  };

  return (
    <AppContext.Provider
      value={{
        playlistData,
        setPlaylistData,
        userCredentials,
        setUserCredentials,
        appSettings,
        setAppSettings,
        isConnected,
        setIsConnected,
        isLoading,
        setIsLoading,
        selectedChannel,
        setSelectedChannel,
        favorites,
        addToFavorites,
        removeFromFavorites,
        isFavorite,
        searchQuery,
        setSearchQuery,
        filteredChannels,
        playlistUrl,
        setPlaylistUrl,
        // EPG
        epgData,
        epgLoading,
        epgError,
        refreshEPG,
        getChannelEPG,
        getChannelProgress,
        epgRefreshTime,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
