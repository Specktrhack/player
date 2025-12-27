import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Dimensions,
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
} from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';

const { width } = Dimensions.get('window');
const cardWidth = (width - 56) / 2;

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
  const { userCredentials, playlistData, setIsConnected, setPlaylistData, favorites } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    setIsConnected(false);
    setPlaylistData(null);
    router.replace('/');
  };

  const dashboardCards: DashboardCard[] = [
    {
      id: 'livetv',
      title: 'Live TV',
      subtitle: 'Watch live channels',
      icon: <Tv size={26} color="#fff" />,
      color: '#6366f1',
      route: '/player',
      count: playlistData?.liveTV.length || 0,
    },
    {
      id: 'movies',
      title: 'Movies',
      subtitle: 'On-demand films',
      icon: <Film size={26} color="#fff" />,
      color: '#ec4899',
      count: playlistData?.movies.length || 0,
    },
    {
      id: 'series',
      title: 'Series',
      subtitle: 'TV series & shows',
      icon: <Clapperboard size={26} color="#fff" />,
      color: '#f59e0b',
      count: playlistData?.series.length || 0,
    },
    {
      id: 'catchup',
      title: 'Catch Up',
      subtitle: 'Replay past shows',
      icon: <Clock size={26} color="#fff" />,
      color: '#10b981',
    },
    {
      id: 'favorites',
      title: 'Favorites',
      subtitle: 'Your saved channels',
      icon: <Heart size={26} color="#fff" />,
      color: '#ef4444',
      count: favorites.length,
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'App preferences',
      icon: <Settings size={26} color="#fff" />,
      color: '#64748b',
    },
  ];

  const handleCardPress = (card: DashboardCard) => {
    if (card.route) {
      router.push(card.route);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.userAvatar}>
            <User size={20} color="#fff" />
          </View>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.username}>{userCredentials?.username || 'User'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color="#888" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={18} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search channels, movies, series..."
          placeholderTextColor="#555"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Subscription Info */}
      <View style={styles.subscriptionCard}>
        <View style={styles.subscriptionRow}>
          <View style={styles.subscriptionItem}>
            <Calendar size={16} color="#6366f1" />
            <Text style={styles.subscriptionLabel}>Expires</Text>
            <Text style={styles.subscriptionValue}>{userCredentials?.expirationDate || 'N/A'}</Text>
          </View>
          <View style={styles.subscriptionDivider} />
          <View style={styles.subscriptionItem}>
            <Wifi size={16} color="#10b981" />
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
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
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
            <Text style={styles.statLabel}>Total Channels</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userCredentials?.maxConnections || 0}</Text>
            <Text style={styles.statLabel}>Connections</Text>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 10 }]}>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 13,
    color: '#888',
  },
  username: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#fff',
  },
  subscriptionCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    padding: 16,
  },
  subscriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subscriptionItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  subscriptionDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  subscriptionLabel: {
    fontSize: 11,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subscriptionValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  statusActive: {
    color: '#10b981',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    width: cardWidth,
    height: 130,
    borderRadius: 16,
    padding: 14,
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginTop: 4,
  },
  cardSubtitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  countBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#6366f1',
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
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
    fontSize: 12,
    color: '#666',
  },
});
