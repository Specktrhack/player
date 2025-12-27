import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Play,
  Pause,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Heart,
  Tv,
  Radio,
  Newspaper,
  Film,
  BookOpen,
  Star,
} from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';
import { groupChannelsByCategory, Channel } from '../src/utils/m3uParser';
import { mockEPG } from '../src/data/mockData';

const { width, height } = Dimensions.get('window');

const getCategoryIcon = (category: string) => {
  const categoryLower = category.toLowerCase();
  if (categoryLower.includes('sport')) return <Radio size={16} color="#6366f1" />;
  if (categoryLower.includes('news')) return <Newspaper size={16} color="#6366f1" />;
  if (categoryLower.includes('movie')) return <Film size={16} color="#6366f1" />;
  if (categoryLower.includes('document')) return <BookOpen size={16} color="#6366f1" />;
  if (categoryLower.includes('entertain')) return <Star size={16} color="#6366f1" />;
  return <Tv size={16} color="#6366f1" />;
};

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { playlistData, selectedChannel, setSelectedChannel, addToFavorites, removeFromFavorites, isFavorite } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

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
          <ChevronLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Live TV</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Left Pane - Categories */}
        <View style={styles.categoriesPane}>
          <Text style={styles.paneTitle}>Categories</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryItem,
                  selectedCategory === category && styles.categoryItemActive,
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                {getCategoryIcon(category)}
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category && styles.categoryTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {category}
                </Text>
                <View style={styles.categoryCount}>
                  <Text style={styles.categoryCountText}>
                    {groupedChannels[category]?.length || 0}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Middle Pane - Channel List */}
        <View style={styles.channelsPane}>
          <Text style={styles.paneTitle}>Channels</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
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
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Right Pane - Player */}
        <View style={styles.playerPane}>
          {/* Video Player Area */}
          <View style={styles.videoContainer}>
            <View style={styles.videoPlaceholder}>
              {selectedChannel ? (
                <>
                  <Tv size={48} color="#6366f1" />
                  <Text style={styles.videoChannelName}>
                    {selectedChannel.displayName}
                  </Text>
                  <Text style={styles.videoStatus}>
                    {isPlaying ? 'Now Playing' : 'Paused'}
                  </Text>
                </>
              ) : (
                <>
                  <Tv size={48} color="#333" />
                  <Text style={styles.videoPrompt}>
                    Select a channel to start watching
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
                  <Pause size={24} color="#fff" />
                ) : (
                  <Play size={24} color="#fff" />
                )}
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.controlBtn}
                onPress={() => setIsMuted(!isMuted)}
              >
                {isMuted ? (
                  <VolumeX size={20} color="#fff" />
                ) : (
                  <Volume2 size={20} color="#fff" />
                )}
              </TouchableOpacity>

              {selectedChannel && (
                <TouchableOpacity
                  style={styles.controlBtn}
                  onPress={toggleFavorite}
                >
                  <Heart
                    size={20}
                    color={isFavorite(selectedChannel?.id || '') ? '#ef4444' : '#fff'}
                    fill={isFavorite(selectedChannel?.id || '') ? '#ef4444' : 'transparent'}
                  />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.controlBtn}
                onPress={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? (
                  <Minimize size={20} color="#fff" />
                ) : (
                  <Maximize size={20} color="#fff" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* EPG Info Bar */}
          <View style={styles.epgContainer}>
            <Text style={styles.epgTitle}>Program Guide</Text>
            <View style={styles.epgItem}>
              <View style={styles.epgDot} />
              <View style={styles.epgInfo}>
                <Text style={styles.epgLabel}>Now</Text>
                <Text style={styles.epgProgram}>{mockEPG.currentProgram.title}</Text>
                <Text style={styles.epgTime}>
                  {mockEPG.currentProgram.startTime} - {mockEPG.currentProgram.endTime}
                </Text>
              </View>
            </View>
            <View style={styles.epgDivider} />
            <View style={styles.epgItem}>
              <View style={[styles.epgDot, styles.epgDotNext]} />
              <View style={styles.epgInfo}>
                <Text style={styles.epgLabel}>Next</Text>
                <Text style={styles.epgProgram}>{mockEPG.nextProgram.title}</Text>
                <Text style={styles.epgTime}>
                  {mockEPG.nextProgram.startTime} - {mockEPG.nextProgram.endTime}
                </Text>
              </View>
            </View>
          </View>
        </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  headerRight: {
    width: 40,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  categoriesPane: {
    width: width * 0.25,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
  },
  paneTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 4,
    gap: 8,
  },
  categoryItemActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  categoryText: {
    flex: 1,
    fontSize: 13,
    color: '#888',
  },
  categoryTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  categoryCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryCountText: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
  },
  channelsPane: {
    width: width * 0.30,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.05)',
    padding: 12,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 4,
    gap: 10,
  },
  channelItemActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  channelLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelInfo: {
    flex: 1,
  },
  channelName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  channelGroup: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  playerPane: {
    flex: 1,
    padding: 12,
  },
  videoContainer: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  videoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoChannelName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginTop: 12,
  },
  videoStatus: {
    fontSize: 13,
    color: '#6366f1',
    marginTop: 4,
  },
  videoPrompt: {
    fontSize: 14,
    color: '#444',
    marginTop: 12,
  },
  videoControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  epgContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 14,
  },
  epgTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  epgItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  epgDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
    marginTop: 4,
  },
  epgDotNext: {
    backgroundColor: '#6366f1',
  },
  epgInfo: {
    flex: 1,
  },
  epgLabel: {
    fontSize: 10,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  epgProgram: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginTop: 2,
  },
  epgTime: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  epgDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginVertical: 10,
  },
});
