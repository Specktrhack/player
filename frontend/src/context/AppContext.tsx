import React, { createContext, useContext, useState, ReactNode } from 'react';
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
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  autoplay: true,
  quality: 'auto',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [playlistData, setPlaylistData] = useState<ParsedPlaylist | null>(null);
  const [userCredentials, setUserCredentials] = useState<UserCredentials | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultSettings);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [favorites, setFavorites] = useState<Channel[]>([]);

  const addToFavorites = (channel: Channel) => {
    setFavorites(prev => {
      if (prev.some(c => c.id === channel.id)) return prev;
      return [...prev, channel];
    });
  };

  const removeFromFavorites = (channelId: string) => {
    setFavorites(prev => prev.filter(c => c.id !== channelId));
  };

  const isFavorite = (channelId: string) => {
    return favorites.some(c => c.id === channelId);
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
