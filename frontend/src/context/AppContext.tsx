import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ParsedPlaylist, Channel } from '../utils/m3uParser';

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
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  autoplay: true,
  quality: 'auto',
};

const FAVORITES_STORAGE_KEY = '@quantum_stream_favorites';

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [playlistData, setPlaylistData] = useState<ParsedPlaylist | null>(null);
  const [userCredentials, setUserCredentials] = useState<UserCredentials | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultSettings);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [favorites, setFavorites] = useState<Channel[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [playlistUrl, setPlaylistUrl] = useState('');

  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    loadFavorites();
  }, []);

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
