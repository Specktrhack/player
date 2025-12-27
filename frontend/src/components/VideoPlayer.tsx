import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import Slider from '@react-native-community/slider';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Tv,
  AlertCircle,
  RefreshCw,
  PictureInPicture2,
} from 'lucide-react-native';
import { Channel } from '../utils/m3uParser';

interface VideoPlayerProps {
  channel: Channel | null;
  onFavoriteToggle?: () => void;
  isFavorite?: boolean;
}

export default function VideoPlayer({ channel, onFavoriteToggle, isFavorite }: VideoPlayerProps) {
  const videoRef = useRef<Video>(null);
  const { width } = useWindowDimensions();
  const isMobile = width < 500;
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isPiPActive, setIsPiPActive] = useState(false);

  useEffect(() => {
    // Reset state when channel changes
    if (channel) {
      setIsLoading(true);
      setError(null);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setIsLoading(false);
    }
  }, [channel?.url]);

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
      setIsLoading(false);
      setError(null);
    } else if (status.error) {
      setError('Stream unavailable or offline');
      setIsLoading(false);
    }
  };

  const handleError = (err: string) => {
    console.error('Video error:', err);
    setError('Stream unavailable or offline');
    setIsLoading(false);
  };

  const togglePlayPause = async () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  };

  const toggleMute = async () => {
    if (!videoRef.current) return;
    const newMuted = !isMuted;
    await videoRef.current.setIsMutedAsync(newMuted);
    setIsMuted(newMuted);
  };

  const handleVolumeChange = async (value: number) => {
    if (!videoRef.current) return;
    setVolume(value);
    await videoRef.current.setVolumeAsync(value);
    if (value === 0) {
      setIsMuted(true);
    } else if (isMuted) {
      setIsMuted(false);
      await videoRef.current.setIsMutedAsync(false);
    }
  };

  const toggleFullscreen = async () => {
    if (!videoRef.current) return;
    if (Platform.OS !== 'web') {
      if (isFullscreen) {
        await videoRef.current.dismissFullscreenPlayer();
      } else {
        await videoRef.current.presentFullscreenPlayer();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const togglePiP = async () => {
    // PiP is platform-specific
    if (Platform.OS === 'web') {
      // Web PiP using Document Picture-in-Picture API
      try {
        const videoElement = document.querySelector('video');
        if (videoElement) {
          if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
            setIsPiPActive(false);
          } else if (document.pictureInPictureEnabled) {
            await videoElement.requestPictureInPicture();
            setIsPiPActive(true);
          }
        }
      } catch (err) {
        console.log('PiP not supported:', err);
      }
    } else {
      // For native platforms, use fullscreen as fallback
      toggleFullscreen();
    }
  };

  const retryStream = async () => {
    setError(null);
    setIsLoading(true);
    if (videoRef.current) {
      await videoRef.current.unloadAsync();
      if (channel) {
        await videoRef.current.loadAsync({ uri: channel.url }, { shouldPlay: true });
      }
    }
  };

  // Hide controls after 3 seconds of no interaction
  useEffect(() => {
    if (showControls && isPlaying && !isLoading && !error) {
      const timer = setTimeout(() => setShowControls(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showControls, isPlaying, isLoading, error]);

  // Hide volume slider after 2 seconds
  useEffect(() => {
    if (showVolumeSlider) {
      const timer = setTimeout(() => setShowVolumeSlider(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showVolumeSlider]);

  if (!channel) {
    return (
      <View style={styles.placeholderContainer}>
        <Tv size={48} color="#333" />
        <Text style={styles.placeholderText}>Select a channel to start watching</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.container} 
      activeOpacity={1}
      onPress={() => setShowControls(true)}
    >
      {/* Video Component */}
      <Video
        ref={videoRef}
        source={{ uri: channel.url }}
        style={styles.video}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay={true}
        isMuted={isMuted}
        volume={volume}
        isLooping={true}
        onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
        onError={(e) => handleError(e)}
        useNativeControls={false}
      />

      {/* Loading Overlay */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Loading stream...</Text>
        </View>
      )}

      {/* Error Overlay with Retry */}
      {error && (
        <View style={styles.errorOverlay}>
          <AlertCircle size={48} color="#ef4444" />
          <Text style={styles.errorTitle}>Stream Offline</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={retryStream}>
            <RefreshCw size={18} color="#fff" />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Channel Info Overlay */}
      {!error && showControls && (
        <View style={styles.infoOverlay}>
          <Text style={styles.channelName} numberOfLines={1}>
            {channel.displayName}
          </Text>
          <Text style={styles.channelGroup}>{channel.group}</Text>
        </View>
      )}

      {/* Volume Slider (only on non-mobile or when explicitly shown) */}
      {showControls && !error && showVolumeSlider && !isMobile && (
        <View style={styles.volumeSliderContainer}>
          <Volume2 size={14} color="#fff" />
          <Slider
            style={styles.volumeSlider}
            minimumValue={0}
            maximumValue={1}
            value={volume}
            onValueChange={handleVolumeChange}
            minimumTrackTintColor="#6366f1"
            maximumTrackTintColor="rgba(255,255,255,0.3)"
            thumbTintColor="#6366f1"
          />
          <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
        </View>
      )}

      {/* Controls Overlay */}
      {showControls && !error && (
        <View style={styles.controlsOverlay}>
          {/* Play/Pause */}
          <TouchableOpacity style={styles.controlBtn} onPress={togglePlayPause}>
            {isPlaying ? (
              <Pause size={22} color="#fff" />
            ) : (
              <Play size={22} color="#fff" />
            )}
          </TouchableOpacity>

          {/* Volume (tap to show slider on desktop, toggle mute on mobile) */}
          <TouchableOpacity 
            style={styles.controlBtn} 
            onPress={() => {
              if (isMobile) {
                toggleMute();
              } else {
                setShowVolumeSlider(!showVolumeSlider);
              }
            }}
            onLongPress={toggleMute}
          >
            {isMuted || volume === 0 ? (
              <VolumeX size={20} color="#fff" />
            ) : (
              <Volume2 size={20} color="#fff" />
            )}
          </TouchableOpacity>

          {/* PiP Button */}
          <TouchableOpacity 
            style={[styles.controlBtn, isPiPActive && styles.controlBtnActive]} 
            onPress={togglePiP}
          >
            <PictureInPicture2 size={20} color="#fff" />
          </TouchableOpacity>

          {/* Fullscreen */}
          <TouchableOpacity style={styles.controlBtn} onPress={toggleFullscreen}>
            {isFullscreen ? (
              <Minimize size={20} color="#fff" />
            ) : (
              <Maximize size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#444',
    fontSize: 14,
    marginTop: 12,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#888',
    fontSize: 14,
    marginTop: 12,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorTitle: {
    color: '#ef4444',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
  },
  errorText: {
    color: '#888',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  channelName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  channelGroup: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  volumeSliderContainer: {
    position: 'absolute',
    bottom: 70,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 10,
    gap: 8,
  },
  volumeSlider: {
    flex: 1,
    height: 20,
  },
  volumeText: {
    color: '#fff',
    fontSize: 12,
    width: 36,
    textAlign: 'right',
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  controlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(99, 102, 241, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlBtnActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.8)',
  },
});
