import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Heart,
  Tv,
  Radio,
  Newspaper,
  Film,
  BookOpen,
  Star,
  ChevronDown,
  ArrowUpAZ,
  ArrowDownAZ,
  ListOrdered,
  Clock,
} from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';
import { groupChannelsByCategory, Channel } from '../src/utils/m3uParser';
import { formatEPGTime, getTimeRemaining } from '../src/utils/epgParser';
import VideoPlayer from '../src/components/VideoPlayer';
import { PlayerSkeleton } from '../src/components/LoadingSkeleton';

type SortOption = 'default' | 'a-z' | 'z-a';

const getCategoryIcon = (category: string, size: number = 16) => {
  const categoryLower = category.toLowerCase();
  if (categoryLower.includes('sport')) return <Radio size={size} color="#6366f1" />;
  if (categoryLower.includes('news')) return <Newspaper size={size} color="#6366f1" />;
  if (categoryLower.includes('movie')) return <Film size={size} color="#6366f1" />;
  if (categoryLower.includes('document')) return <BookOpen size={size} color="#6366f1" />;
  if (categoryLower.includes('entertain')) return <Star size={size} color="#6366f1" />;
  return <Tv size={size} color="#6366f1" />;
};

const getSortIcon = (sortOption: SortOption) => {
  switch (sortOption) {
    case 'a-z':
      return <ArrowUpAZ size={16} color="#6366f1" />;
    case 'z-a':
      return <ArrowDownAZ size={16} color="#6366f1" />;
    default:
      return <ListOrdered size={16} color="#6366f1" />;
  }
};

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { 
    playlistData, 
    selectedChannel, 
    setSelectedChannel, 
    addToFavorites, 
    removeFromFavorites, 
    isFavorite,
    isLoading,
    filteredChannels,
    searchQuery,
    // EPG
    getChannelEPG,
    getChannelProgress,
    epgRefreshTime,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [showCategories, setShowCategories] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [showSortMenu, setShowSortMenu] = useState(false);

  // Group channels by category
  const groupedChannels = useMemo(() => {
    if (!playlistData?.liveTV) return {};
    return groupChannelsByCategory(playlistData.liveTV);
  }, [playlistData]);

  const categories = useMemo(() => Object.keys(groupedChannels), [groupedChannels]);

  // Set default category
  useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0]);
    }
  }, [categories, selectedCategory]);

  // Get current channels, apply search filter and sorting
  const currentChannels = useMemo(() => {
    let channels = selectedCategory ? groupedChannels[selectedCategory] || [] : [];
    channels = filteredChannels(channels);
    
    // Apply sorting (create a copy to avoid mutating original)
    if (sortOption === 'a-z') {
      return [...channels].sort((a, b) => 
        a.displayName.localeCompare(b.displayName)
      );
    } else if (sortOption === 'z-a') {
      return [...channels].sort((a, b) => 
        b.displayName.localeCompare(a.displayName)
      );
    }
    return channels;
  }, [selectedCategory, groupedChannels, filteredChannels, searchQuery, sortOption]);

  const handleChannelSelect = (channel: Channel) => {
    setSelectedChannel(channel);
  };

  const toggleFavorite = (channel: Channel) => {
    if (isFavorite(channel.id)) {
      removeFromFavorites(channel.id);
    } else {
      addToFavorites(channel);
    }
  };

  // Get EPG for selected channel
  const selectedChannelEPG = selectedChannel ? getChannelEPG(selectedChannel.id) : null;

  const sortOptions: { label: string; value: SortOption }[] = [
    { label: 'Default', value: 'default' },
    { label: 'A → Z', value: 'a-z' },
    { label: 'Z → A', value: 'z-a' },
  ];

  // Show skeleton while loading
  if (isLoading || !playlistData) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ChevronLeft size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Live TV</Text>
          <View style={styles.headerRight} />
        </View>
        <PlayerSkeleton />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ChevronLeft size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Live TV</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Video Player Area */}
      <View style={[styles.videoContainer, { height: width * 0.56 }]}>
        <VideoPlayer 
          channel={selectedChannel}
          onFavoriteToggle={() => selectedChannel && toggleFavorite(selectedChannel)}
          isFavorite={selectedChannel ? isFavorite(selectedChannel.id) : false}
        />
      </View>

      {/* EPG Info Bar - Now with Real Data */}
      <View style={styles.epgBar}>
        {selectedChannelEPG?.current ? (
          <>
            <View style={styles.epgCurrentItem}>
              <View style={styles.epgDotLive} />
              <View style={styles.epgCurrentInfo}>
                <View style={styles.epgCurrentHeader}>
                  <Text style={styles.epgLabel}>LIVE</Text>
                  <Text style={styles.epgTimeRemaining}>
                    {getTimeRemaining(selectedChannelEPG.current)}
                  </Text>
                </View>
                <Text style={styles.epgCurrentTitle} numberOfLines={1}>
                  {selectedChannelEPG.current.title}
                </Text>
                <Text style={styles.epgTime}>
                  {formatEPGTime(selectedChannelEPG.current.start)} - {formatEPGTime(selectedChannelEPG.current.stop)}
                </Text>
                {/* Progress Bar */}
                <View style={styles.epgProgressContainer}>
                  <View 
                    style={[
                      styles.epgProgressBar, 
                      { width: `${getChannelProgress(selectedChannel?.id || '')}%` }
                    ]} 
                  />
                </View>
              </View>
            </View>
            {selectedChannelEPG?.next && (
              <View style={styles.epgNextItem}>
                <View style={styles.epgDotNext} />
                <View style={styles.epgNextInfo}>
                  <Text style={styles.epgLabel}>NEXT</Text>
                  <Text style={styles.epgNextTitle} numberOfLines={1}>
                    {selectedChannelEPG.next.title}
                  </Text>
                  <Text style={styles.epgTime}>
                    {formatEPGTime(selectedChannelEPG.next.start)}
                  </Text>
                </View>
              </View>
            )}
          </>
        ) : (
          <View style={styles.epgEmpty}>
            <Clock size={14} color="#555" />
            <Text style={styles.epgEmptyText}>No program info available</Text>
          </View>
        )}
      </View>

      {/* Category & Sort Row */}
      <View style={styles.filterRow}>
        {/* Category Selector */}
        <TouchableOpacity 
          style={styles.categorySelector}
          onPress={() => {
            setShowCategories(!showCategories);
            setShowSortMenu(false);
          }}
        >
          <View style={styles.categorySelectorLeft}>
            {getCategoryIcon(selectedCategory, 16)}
            <Text style={styles.categorySelectorText} numberOfLines={1}>
              {selectedCategory || 'Category'}
            </Text>
            <View style={styles.categoryCountBadge}>
              <Text style={styles.categoryCountText}>{currentChannels.length}</Text>
            </View>
          </View>
          <ChevronDown 
            size={16} 
            color="#888" 
            style={{ transform: [{ rotate: showCategories ? '180deg' : '0deg' }] }}
          />
        </TouchableOpacity>

        {/* Sort Selector */}
        <TouchableOpacity 
          style={styles.sortSelector}
          onPress={() => {
            setShowSortMenu(!showSortMenu);
            setShowCategories(false);
          }}
        >
          {getSortIcon(sortOption)}
          <Text style={styles.sortText}>
            {sortOption === 'default' ? 'Sort' : sortOption.toUpperCase()}
          </Text>
          <ChevronDown 
            size={14} 
            color="#888" 
            style={{ transform: [{ rotate: showSortMenu ? '180deg' : '0deg' }] }}
          />
        </TouchableOpacity>
      </View>

      {/* Category Dropdown */}
      {showCategories && (
        <View style={styles.categoryDropdown}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryChip,
                  selectedCategory === category && styles.categoryChipActive,
                ]}
                onPress={() => {
                  setSelectedCategory(category);
                  setShowCategories(false);
                }}
              >
                {getCategoryIcon(category, 14)}
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === category && styles.categoryChipTextActive,
                  ]}
                >
                  {category}
                </Text>
                <View style={styles.categoryChipCount}>
                  <Text style={styles.categoryChipCountText}>
                    {groupedChannels[category]?.length || 0}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Sort Menu Dropdown */}
      {showSortMenu && (
        <View style={styles.sortDropdown}>
          {sortOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.sortOption,
                sortOption === option.value && styles.sortOptionActive,
              ]}
              onPress={() => {
                setSortOption(option.value);
                setShowSortMenu(false);
              }}
            >
              {getSortIcon(option.value)}
              <Text
                style={[
                  styles.sortOptionText,
                  sortOption === option.value && styles.sortOptionTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Channel List with EPG Info */}
      <ScrollView style={styles.channelList} showsVerticalScrollIndicator={false}>
        {currentChannels.length === 0 ? (
          <View style={styles.emptyState}>
            <Tv size={32} color="#333" />
            <Text style={styles.emptyText}>No channels found</Text>
          </View>
        ) : (
          currentChannels.map((channel) => {
            const channelEPG = getChannelEPG(channel.id);
            const progress = getChannelProgress(channel.id);
            
            return (
              <TouchableOpacity
                key={channel.id}
                style={[
                  styles.channelItem,
                  selectedChannel?.id === channel.id && styles.channelItemActive,
                ]}
                onPress={() => handleChannelSelect(channel)}
              >
                <View style={styles.channelLogo}>
                  <Tv size={18} color="#6366f1" />
                </View>
                <View style={styles.channelInfo}>
                  <Text style={styles.channelName} numberOfLines={1}>
                    {channel.displayName}
                  </Text>
                  {/* Show current program title */}
                  {channelEPG?.current ? (
                    <Text style={styles.channelProgram} numberOfLines={1}>
                      {channelEPG.current.title}
                    </Text>
                  ) : (
                    <Text style={styles.channelGroup} numberOfLines={1}>
                      {channel.group}
                    </Text>
                  )}
                  {/* Progress bar */}
                  {channelEPG?.current && progress > 0 && (
                    <View style={styles.channelProgressContainer}>
                      <View 
                        style={[styles.channelProgressBar, { width: `${progress}%` }]} 
                      />
                    </View>
                  )}
                </View>
                
                {/* Favorite Button */}
                <TouchableOpacity 
                  style={styles.favoriteBtn}
                  onPress={() => toggleFavorite(channel)}
                >
                  <Heart 
                    size={18} 
                    color={isFavorite(channel.id) ? '#ef4444' : '#555'}
                    fill={isFavorite(channel.id) ? '#ef4444' : 'transparent'}
                  />
                </TouchableOpacity>

                {/* Playing Indicator */}
                {selectedChannel?.id === channel.id && (
                  <View style={styles.playingIndicator}>
                    <View style={styles.playingDot} />
                    <View style={[styles.playingDot, { height: 14 }]} />
                    <View style={[styles.playingDot, { height: 8 }]} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  headerRight: {
    width: 36,
  },
  videoContainer: {
    marginHorizontal: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  // Enhanced EPG Bar Styles
  epgBar: {
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 8,
    padding: 10,
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.15)',
  },
  epgCurrentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  epgDotLive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    marginTop: 4,
    marginRight: 8,
  },
  epgCurrentInfo: {
    flex: 1,
  },
  epgCurrentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  epgLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ef4444',
    letterSpacing: 0.5,
  },
  epgTimeRemaining: {
    fontSize: 10,
    color: '#888',
  },
  epgCurrentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  epgTime: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  epgProgressContainer: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 1.5,
    marginTop: 6,
    overflow: 'hidden',
  },
  epgProgressBar: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 1.5,
  },
  epgNextItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  epgDotNext: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6366f1',
    marginTop: 4,
    marginRight: 8,
    marginLeft: 1,
  },
  epgNextInfo: {
    flex: 1,
  },
  epgNextTitle: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 2,
  },
  epgEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  epgEmptyText: {
    fontSize: 12,
    color: '#555',
  },
  // Filter Row
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    marginBottom: 8,
    gap: 8,
  },
  categorySelector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  categorySelectorLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categorySelectorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  categoryCountBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  categoryCountText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  sortSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    gap: 6,
  },
  sortText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
  },
  categoryDropdown: {
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  categoryChipText: {
    fontSize: 12,
    color: '#888',
  },
  categoryChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  categoryChipCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  categoryChipCountText: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
  },
  sortDropdown: {
    marginHorizontal: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(30, 30, 50, 0.95)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    overflow: 'hidden',
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  sortOptionActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
  sortOptionText: {
    fontSize: 14,
    color: '#888',
  },
  sortOptionTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  // Channel List
  channelList: {
    flex: 1,
    paddingHorizontal: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#555',
    fontSize: 14,
    marginTop: 12,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  channelItemActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  channelLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  channelInfo: {
    flex: 1,
  },
  channelName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  channelProgram: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  channelGroup: {
    fontSize: 11,
    color: '#555',
    marginTop: 2,
  },
  channelProgressContainer: {
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 1,
    marginTop: 4,
    overflow: 'hidden',
  },
  channelProgressBar: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 1,
  },
  favoriteBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginLeft: 4,
  },
  playingDot: {
    width: 3,
    height: 10,
    borderRadius: 1.5,
    backgroundColor: '#6366f1',
  },
});
