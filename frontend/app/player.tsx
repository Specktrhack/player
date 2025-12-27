import React, { useState, useMemo } from 'react';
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
  Play,
  Pause,
  Maximize,
  Volume2,
  VolumeX,
  Heart,
  Tv,
  Radio,
  Newspaper,
  Film,
  BookOpen,
  Star,
  ChevronDown,
} from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';
import { groupChannelsByCategory, Channel } from '../src/utils/m3uParser';
import { mockEPG } from '../src/data/mockData';

const getCategoryIcon = (category: string, size: number = 16) => {
  const categoryLower = category.toLowerCase();
  if (categoryLower.includes('sport')) return <Radio size={size} color="#6366f1" />;
  if (categoryLower.includes('news')) return <Newspaper size={size} color="#6366f1" />;
  if (categoryLower.includes('movie')) return <Film size={size} color="#6366f1" />;
  if (categoryLower.includes('document')) return <BookOpen size={size} color="#6366f1" />;
  if (categoryLower.includes('entertain')) return <Star size={size} color="#6366f1" />;
  return <Tv size={size} color="#6366f1" />;
};

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { playlistData, selectedChannel, setSelectedChannel, addToFavorites, removeFromFavorites, isFavorite } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  // Group channels by category
  const groupedChannels = useMemo(() => {
    if (!playlistData?.liveTV) return {};
    return groupChannelsByCategory(playlistData.liveTV);
  }, [playlistData]);

  const categories = useMemo(() => Object.keys(groupedChannels), [groupedChannels]);

  // Set default category
  React.useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0]);
    }
  }, [categories, selectedCategory]);

  const currentChannels = selectedCategory ? groupedChannels[selectedCategory] || [] : [];

  const handleChannelSelect = (channel: Channel) => {
    setSelectedChannel(channel);
    setIsPlaying(true);
  };

  const toggleFavorite = () => {
    if (!selectedChannel) return;
    if (isFavorite(selectedChannel.id)) {
      removeFromFavorites(selectedChannel.id);
    } else {
      addToFavorites(selectedChannel);
    }
  };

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
        <View style={styles.videoPlaceholder}>
          {selectedChannel ? (
            <>
              <Tv size={40} color="#6366f1" />
              <Text style={styles.videoChannelName}>
                {selectedChannel.displayName}
              </Text>
              <Text style={styles.videoStatus}>
                {isPlaying ? 'Now Playing' : 'Paused'}
              </Text>
            </>
          ) : (
            <>
              <Tv size={40} color="#333" />
              <Text style={styles.videoPrompt}>
                Select a channel to start
              </Text>
            </>
          )}
        </View>

        {/* Video Controls Overlay */}
        <View style={styles.videoControls}>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? (
              <Pause size={20} color="#fff" />
            ) : (
              <Play size={20} color="#fff" />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <VolumeX size={18} color="#fff" />
            ) : (
              <Volume2 size={18} color="#fff" />
            )}
          </TouchableOpacity>

          {selectedChannel && (
            <TouchableOpacity
              style={styles.controlBtn}
              onPress={toggleFavorite}
            >
              <Heart
                size={18}
                color={isFavorite(selectedChannel?.id || '') ? '#ef4444' : '#fff'}
                fill={isFavorite(selectedChannel?.id || '') ? '#ef4444' : 'transparent'}
              />
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.controlBtn}>
            <Maximize size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* EPG Info Bar */}
      <View style={styles.epgBar}>
        <View style={styles.epgItem}>
          <View style={styles.epgDot} />
          <Text style={styles.epgText}>
            Now: {mockEPG.currentProgram.title}
          </Text>
        </View>
        <View style={styles.epgItem}>
          <View style={[styles.epgDot, styles.epgDotNext]} />
          <Text style={styles.epgText}>
            Next: {mockEPG.nextProgram.title}
          </Text>
        </View>
      </View>

      {/* Category Selector */}
      <TouchableOpacity 
        style={styles.categorySelector}
        onPress={() => setShowCategories(!showCategories)}
      >
        <View style={styles.categorySelectorLeft}>
          {getCategoryIcon(selectedCategory, 18)}
          <Text style={styles.categorySelectorText}>{selectedCategory || 'Select Category'}</Text>
        </View>
        <ChevronDown 
          size={18} 
          color="#888" 
          style={{ transform: [{ rotate: showCategories ? '180deg' : '0deg' }] }}
        />
      </TouchableOpacity>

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

      {/* Channel List */}
      <ScrollView style={styles.channelList} showsVerticalScrollIndicator={false}>
        {currentChannels.map((channel) => (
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
              <Text style={styles.channelGroup} numberOfLines={1}>
                {channel.group}
              </Text>
            </View>
            {isFavorite(channel.id) && (
              <Heart size={14} color="#ef4444" fill="#ef4444" />
            )}
            {selectedChannel?.id === channel.id && isPlaying && (
              <View style={styles.playingIndicator}>
                <View style={styles.playingDot} />
                <View style={[styles.playingDot, { height: 12 }]} />
                <View style={[styles.playingDot, { height: 8 }]} />
              </View>
            )}
          </TouchableOpacity>
        ))}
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
    backgroundColor: '#000',
    marginHorizontal: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoChannelName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginTop: 10,
  },
  videoStatus: {
    fontSize: 12,
    color: '#6366f1',
    marginTop: 4,
  },
  videoPrompt: {
    fontSize: 13,
    color: '#444',
    marginTop: 10,
  },
  videoControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  controlBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  epgBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 16,
  },
  epgItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  epgDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
  },
  epgDotNext: {
    backgroundColor: '#6366f1',
  },
  epgText: {
    fontSize: 11,
    color: '#888',
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  categorySelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categorySelectorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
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
  channelList: {
    flex: 1,
    paddingHorizontal: 12,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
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
    marginRight: 12,
  },
  channelInfo: {
    flex: 1,
  },
  channelName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  channelGroup: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginLeft: 10,
  },
  playingDot: {
    width: 3,
    height: 10,
    borderRadius: 1.5,
    backgroundColor: '#6366f1',
  },
});
