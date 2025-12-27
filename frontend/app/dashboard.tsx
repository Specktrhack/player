import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Tv,
  Film,
  Clapperboard,
  Clock,
  Heart,
  Settings,
  Search,
  User,
  Calendar,
  Wifi,
  LogOut,
  X,
} from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';
import { DashboardSkeleton } from '../src/components/LoadingSkeleton';

interface DashboardCard {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  route?: string;
  count?: number;
}

export default function Dashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { 
    userCredentials, 
    playlistData, 
    setIsConnected, 
    setPlaylistData, 
    favorites,
    searchQuery,
    setSearchQuery,
    filteredChannels,
    isLoading,
  } = useApp();
  
  const [localSearch, setLocalSearch] = useState('');

  const handleLogout = () => {
    setIsConnected(false);
    setPlaylistData(null);
    setSearchQuery('');
    router.replace('/');
  };

  const handleSearch = (text: string) => {
    setLocalSearch(text);
    setSearchQuery(text);
  };

  const clearSearch = () => {
    setLocalSearch('');
    setSearchQuery('');
  };

  // Get all channels for search
  const allChannels = useMemo(() => {
    if (!playlistData) return [];
    return [
      ...playlistData.liveTV,
      ...playlistData.movies,
      ...playlistData.series,
    ];
  }, [playlistData]);

  // Filter channels based on search
  const searchResults = useMemo(() => {
    if (!localSearch.trim()) return [];
    return filteredChannels(allChannels).slice(0, 5); // Show top 5 results
  }, [localSearch, allChannels, filteredChannels]);

  const dashboardCards: DashboardCard[] = [
    {
      id: 'livetv',
      title: 'Live TV',
      subtitle: 'Watch live',
      icon: <Tv size={24} color="#fff" />,
      color: '#6366f1',
      route: '/player',
      count: playlistData?.liveTV.length || 0,
    },
    {
      id: 'movies',
      title: 'Movies',
      subtitle: 'On-demand',
      icon: <Film size={24} color="#fff" />,
      color: '#ec4899',
      count: playlistData?.movies.length || 0,
    },
    {
      id: 'series',
      title: 'Series',
      subtitle: 'TV shows',
      icon: <Clapperboard size={24} color="#fff" />,
      color: '#f59e0b',
      count: playlistData?.series.length || 0,
    },
    {
      id: 'catchup',
      title: 'Catch Up',
      subtitle: 'Replay shows',
      icon: <Clock size={24} color="#fff" />,
      color: '#10b981',
    },
    {
      id: 'favorites',
      title: 'Favorites',
      subtitle: 'Saved',
      icon: <Heart size={24} color="#fff" />,
      color: '#ef4444',
      count: favorites.length,
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'Preferences',
      icon: <Settings size={24} color="#fff" />,
      color: '#64748b',
      route: '/settings',
    },
  ];

  const handleCardPress = (card: DashboardCard) => {
    if (card.route) {
      router.push(card.route);
    }
  };

  // Show skeleton while loading
  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <DashboardSkeleton />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.userAvatar}>
            <User size={18} color="#fff" />
          </View>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.username}>{userCredentials?.username || 'User'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={18} color="#888" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={16} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search channels, movies..."
          placeholderTextColor="#555"
          value={localSearch}
          onChangeText={handleSearch}
        />
        {localSearch.length > 0 && (
          <TouchableOpacity onPress={clearSearch} style={styles.clearBtn}>
            <X size={16} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Results Dropdown */}
      {searchResults.length > 0 && (
        <View style={styles.searchResults}>
          {searchResults.map((channel) => (
            <TouchableOpacity
              key={channel.id}
              style={styles.searchResultItem}
              onPress={() => {
                clearSearch();
                router.push('/player');
              }}
            >
              <Tv size={16} color="#6366f1" />
              <View style={styles.searchResultInfo}>
                <Text style={styles.searchResultName} numberOfLines={1}>
                  {channel.displayName}
                </Text>
                <Text style={styles.searchResultGroup}>{channel.group}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Subscription Info */}
      <View style={styles.subscriptionCard}>
        <View style={styles.subscriptionRow}>
          <View style={styles.subscriptionItem}>
            <Calendar size={14} color="#6366f1" />
            <Text style={styles.subscriptionLabel}>Expires</Text>
            <Text style={styles.subscriptionValue}>{userCredentials?.expirationDate || 'N/A'}</Text>
          </View>
          <View style={styles.subscriptionDivider} />
          <View style={styles.subscriptionItem}>
            <Wifi size={14} color="#10b981" />
            <Text style={styles.subscriptionLabel}>Status</Text>
            <Text style={[styles.subscriptionValue, styles.statusActive]}>
              {userCredentials?.status || 'Active'}
            </Text>
          </View>
        </View>
      </View>

      {/* Main Content Grid */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <View style={styles.cardsGrid}>
          {dashboardCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[styles.card, { backgroundColor: card.color }]}
              onPress={() => handleCardPress(card)}
              activeOpacity={0.85}
            >
              <View style={styles.cardIconContainer}>
                {card.icon}
              </View>
              <View>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
              </View>
              {card.count !== undefined && (
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{card.count}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{playlistData?.categories.length || 0}</Text>
            <Text style={styles.statLabel}>Categories</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {(playlistData?.liveTV.length || 0) + 
               (playlistData?.movies.length || 0) + 
               (playlistData?.series.length || 0)}
            </Text>
            <Text style={styles.statLabel}>Channels</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userCredentials?.maxConnections || 0}</Text>
            <Text style={styles.statLabel}>Connections</Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.connectionStatus}>
          <View style={styles.statusDot} />
          <Text style={styles.footerText}>Connected</Text>
        </View>
        <Text style={styles.footerText}>Exp: {userCredentials?.expirationDate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0c15',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 12,
    color: '#888',
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#fff',
  },
  clearBtn: {
    padding: 4,
  },
  searchResults: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(30, 30, 50, 0.95)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    overflow: 'hidden',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    gap: 10,
  },
  searchResultInfo: {
    flex: 1,
  },
  searchResultName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  searchResultGroup: {
    color: '#666',
    fontSize: 11,
    marginTop: 2,
  },
  subscriptionCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    padding: 12,
  },
  subscriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subscriptionItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  subscriptionDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  subscriptionLabel: {
    fontSize: 10,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subscriptionValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  statusActive: {
    color: '#10b981',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    width: '48%',
    height: 120,
    borderRadius: 14,
    padding: 12,
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  cardSubtitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  countBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6366f1',
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  footerText: {
    fontSize: 11,
    color: '#666',
  },
});
