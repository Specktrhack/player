import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tv, Link, Server, User, Lock, Zap, Play, Radio, AlertCircle } from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';
import { fetchPlaylist, fetchXtreamPlaylist } from '../src/utils/playlistFetcher';
import { mockUserCredentials } from '../src/data/mockData';

export default function PlaylistGateway() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setPlaylistData, setUserCredentials, setIsConnected, setPlaylistUrl } = useApp();
  
  const [activeTab, setActiveTab] = useState<'m3u' | 'xtream'>('m3u');
  const [playlistUrlInput, setPlaylistUrlInput] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setIsLoading(true);
    setError(null);

    try {
      let result;
      
      if (activeTab === 'm3u') {
        result = await fetchPlaylist(playlistUrlInput.trim());
        if (result.success) {
          setPlaylistUrl(playlistUrlInput.trim());
        }
      } else {
        result = await fetchXtreamPlaylist(serverUrl.trim(), username.trim(), password.trim());
        if (result.success) {
          setPlaylistUrl(serverUrl.trim());
        }
      }

      if (result.success && result.data) {
        setPlaylistData(result.data);
        setUserCredentials({
          ...mockUserCredentials,
          username: username.trim() || 'quantum_user',
        });
        setIsConnected(true);
        router.replace('/dashboard');
      } else {
        setError(result.error || 'Failed to load playlist');
      }
    } catch (err) {
      console.error('Connection error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Tv size={36} color="#fff" strokeWidth={1.5} />
            </View>
            <Text style={styles.logoText}>Quantum Stream</Text>
          </View>
          <Text style={styles.tagline}>Premium IPTV Experience</Text>
        </View>

        {/* Glassmorphism Card */}
        <View style={styles.glassCard}>
          <View style={styles.glassCardInner}>
            {/* Tab Buttons */}
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'm3u' && styles.activeTab]}
                onPress={() => { setActiveTab('m3u'); setError(null); }}
              >
                <Link size={16} color={activeTab === 'm3u' ? '#fff' : '#666'} />
                <Text style={[styles.tabText, activeTab === 'm3u' && styles.activeTabText]}>
                  M3U Playlist
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'xtream' && styles.activeTab]}
                onPress={() => { setActiveTab('xtream'); setError(null); }}
              >
                <Server size={16} color={activeTab === 'xtream' ? '#fff' : '#666'} />
                <Text style={[styles.tabText, activeTab === 'xtream' && styles.activeTabText]}>
                  Xtream Codes
                </Text>
              </TouchableOpacity>
            </View>

            {/* Error Message */}
            {error && (
              <View style={styles.errorContainer}>
                <AlertCircle size={16} color="#ef4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* M3U Tab Content */}
            {activeTab === 'm3u' && (
              <View style={styles.tabContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Playlist URL</Text>
                  <View style={styles.inputWrapper}>
                    <Link size={18} color="#6366f1" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="http://example.com/playlist.m3u"
                      placeholderTextColor="#444"
                      value={playlistUrlInput}
                      onChangeText={setPlaylistUrlInput}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                    />
                  </View>
                </View>

                <View style={styles.dividerContainer}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity style={styles.fileUploadBtn}>
                  <Radio size={20} color="#6366f1" />
                  <Text style={styles.fileUploadText}>Upload M3U File</Text>
                </TouchableOpacity>

                <View style={styles.hintContainer}>
                  <Text style={styles.hintText}>
                    Tip: Supports .m3u and .m3u8 playlist formats
                  </Text>
                </View>
              </View>
            )}

            {/* Xtream Codes Tab Content */}
            {activeTab === 'xtream' && (
              <View style={styles.tabContent}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Server URL</Text>
                  <View style={styles.inputWrapper}>
                    <Server size={18} color="#6366f1" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="http://server.example.com:8080"
                      placeholderTextColor="#444"
                      value={serverUrl}
                      onChangeText={setServerUrl}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Username</Text>
                  <View style={styles.inputWrapper}>
                    <User size={18} color="#6366f1" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Your username"
                      placeholderTextColor="#444"
                      value={username}
                      onChangeText={setUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <View style={styles.inputWrapper}>
                    <Lock size={18} color="#6366f1" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Your password"
                      placeholderTextColor="#444"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                </View>
              </View>
            )}

            {/* Connect Button */}
            <TouchableOpacity
              style={[styles.connectBtn, isLoading && styles.connectBtnDisabled]}
              onPress={handleConnect}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.connectBtnText}>Connecting...</Text>
                </>
              ) : (
                <>
                  <Zap size={20} color="#fff" />
                  <Text style={styles.connectBtnText}>Connect & Load</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Demo Notice */}
            <Text style={styles.demoNotice}>
              Leave fields empty to load demo playlist
            </Text>
          </View>
        </View>

        {/* Features */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <Play size={18} color="#6366f1" />
            <Text style={styles.featureText}>HD Quality</Text>
          </View>
          <View style={styles.featureItem}>
            <Tv size={18} color="#6366f1" />
            <Text style={styles.featureText}>Live TV</Text>
          </View>
          <View style={styles.featureItem}>
            <Radio size={18} color="#6366f1" />
            <Text style={styles.featureText}>VOD</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0c15',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: '#666',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  glassCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
    backgroundColor: 'rgba(20, 20, 35, 0.8)',
    overflow: 'hidden',
  },
  glassCardInner: {
    padding: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  activeTab: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: '#ef4444',
    fontSize: 13,
  },
  tabContent: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.15)',
  },
  inputIcon: {
    marginLeft: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#fff',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    color: '#666',
    paddingHorizontal: 12,
    fontSize: 12,
  },
  fileUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    borderStyle: 'dashed',
    gap: 8,
  },
  fileUploadText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
  hintContainer: {
    marginTop: 12,
  },
  hintText: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
  },
  connectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
  },
  connectBtnDisabled: {
    opacity: 0.7,
  },
  connectBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  demoNotice: {
    textAlign: 'center',
    color: '#555',
    fontSize: 12,
    marginTop: 12,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
    gap: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    color: '#888',
    fontSize: 13,
  },
});
