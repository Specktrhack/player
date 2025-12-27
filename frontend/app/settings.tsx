import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {
  ChevronLeft,
  Download,
  Upload,
  Heart,
  Database,
  Trash2,
  Info,
  CheckCircle,
  AlertCircle,
  Moon,
  Volume2,
  Tv,
} from 'lucide-react-native';
import { useApp } from '../src/context/AppContext';
import { Channel } from '../src/utils/m3uParser';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { favorites, addToFavorites, removeFromFavorites, playlistUrl } = useApp();
  
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const exportFavorites = async () => {
    if (favorites.length === 0) {
      setExportStatus('error');
      setStatusMessage('No favorites to export');
      setTimeout(() => setExportStatus('idle'), 3000);
      return;
    }

    try {
      const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        source: 'Quantum Stream',
        favorites: favorites,
      };

      const jsonString = JSON.stringify(exportData, null, 2);
      const fileName = `quantum_stream_favorites_${Date.now()}.json`;

      if (Platform.OS === 'web') {
        // Web download using Blob
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        setExportStatus('success');
        setStatusMessage(`Exported ${favorites.length} favorites`);
      } else {
        // Native platforms using expo-file-system and expo-sharing
        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, jsonString);
        
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/json',
            dialogTitle: 'Export Favorites',
          });
          setExportStatus('success');
          setStatusMessage(`Exported ${favorites.length} favorites`);
        }
      }
    } catch (error) {
      console.error('Export error:', error);
      setExportStatus('error');
      setStatusMessage('Failed to export favorites');
    }
    
    setTimeout(() => setExportStatus('idle'), 3000);
  };

  const importFavorites = async () => {
    try {
      if (Platform.OS === 'web') {
        // Web file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        
        input.onchange = async (e: any) => {
          const file = e.target.files?.[0];
          if (!file) return;

          const reader = new FileReader();
          reader.onload = (event) => {
            try {
              const content = event.target?.result as string;
              processImportedData(content);
            } catch (err) {
              setImportStatus('error');
              setStatusMessage('Failed to read file');
              setTimeout(() => setImportStatus('idle'), 3000);
            }
          };
          reader.readAsText(file);
        };
        
        input.click();
      } else {
        // Native platforms using expo-document-picker
        const result = await DocumentPicker.getDocumentAsync({
          type: 'application/json',
          copyToCacheDirectory: true,
        });

        if (result.canceled || !result.assets?.[0]) {
          return;
        }

        const fileUri = result.assets[0].uri;
        const content = await FileSystem.readAsStringAsync(fileUri);
        processImportedData(content);
      }
    } catch (error) {
      console.error('Import error:', error);
      setImportStatus('error');
      setStatusMessage('Failed to import favorites');
      setTimeout(() => setImportStatus('idle'), 3000);
    }
  };

  const processImportedData = (content: string) => {
    try {
      const data = JSON.parse(content);
      
      // Validate data structure
      if (!data.favorites || !Array.isArray(data.favorites)) {
        setImportStatus('error');
        setStatusMessage('Invalid file format');
        setTimeout(() => setImportStatus('idle'), 3000);
        return;
      }

      // Merge imported favorites
      let importedCount = 0;
      data.favorites.forEach((channel: Channel) => {
        if (channel.id && channel.displayName && channel.url) {
          addToFavorites(channel);
          importedCount++;
        }
      });

      setImportStatus('success');
      setStatusMessage(`Imported ${importedCount} favorites`);
      setTimeout(() => setImportStatus('idle'), 3000);
    } catch (error) {
      setImportStatus('error');
      setStatusMessage('Invalid JSON format');
      setTimeout(() => setImportStatus('idle'), 3000);
    }
  };

  const clearAllFavorites = () => {
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to clear all favorites?')) {
        favorites.forEach(channel => removeFromFavorites(channel.id));
        setStatusMessage('All favorites cleared');
        setExportStatus('success');
        setTimeout(() => setExportStatus('idle'), 2000);
      }
    } else {
      Alert.alert(
        'Clear Favorites',
        'Are you sure you want to clear all favorites?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Clear', 
            style: 'destructive',
            onPress: () => {
              favorites.forEach(channel => removeFromFavorites(channel.id));
            }
          },
        ]
      );
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ChevronLeft size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Data Management Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Database size={18} color="#6366f1" />
            <Text style={styles.sectionTitle}>Data Management</Text>
          </View>

          {/* Export Favorites */}
          <TouchableOpacity style={styles.settingItem} onPress={exportFavorites}>
            <View style={styles.settingItemLeft}>
              <View style={[styles.settingIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                <Download size={20} color="#10b981" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Export Favorites</Text>
                <Text style={styles.settingDescription}>
                  Download favorites as JSON file
                </Text>
              </View>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{favorites.length}</Text>
            </View>
          </TouchableOpacity>

          {/* Import Favorites */}
          <TouchableOpacity style={styles.settingItem} onPress={importFavorites}>
            <View style={styles.settingItemLeft}>
              <View style={[styles.settingIcon, { backgroundColor: 'rgba(99, 102, 241, 0.1)' }]}>
                <Upload size={20} color="#6366f1" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Import Favorites</Text>
                <Text style={styles.settingDescription}>
                  Restore favorites from JSON file
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Clear Favorites */}
          <TouchableOpacity style={styles.settingItem} onPress={clearAllFavorites}>
            <View style={styles.settingItemLeft}>
              <View style={[styles.settingIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
                <Trash2 size={20} color="#ef4444" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Clear All Favorites</Text>
                <Text style={styles.settingDescription}>
                  Remove all saved channels
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Status Message */}
          {(exportStatus !== 'idle' || importStatus !== 'idle') && (
            <View style={[
              styles.statusMessage,
              (exportStatus === 'success' || importStatus === 'success') && styles.statusSuccess,
              (exportStatus === 'error' || importStatus === 'error') && styles.statusError,
            ]}>
              {(exportStatus === 'success' || importStatus === 'success') ? (
                <CheckCircle size={16} color="#10b981" />
              ) : (
                <AlertCircle size={16} color="#ef4444" />
              )}
              <Text style={styles.statusText}>{statusMessage}</Text>
            </View>
          )}
        </View>

        {/* Favorites Preview Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Heart size={18} color="#ef4444" />
            <Text style={styles.sectionTitle}>Favorite Channels</Text>
          </View>

          {favorites.length === 0 ? (
            <View style={styles.emptyState}>
              <Heart size={32} color="#333" />
              <Text style={styles.emptyText}>No favorites yet</Text>
              <Text style={styles.emptySubtext}>
                Tap the heart icon on any channel to save it
              </Text>
            </View>
          ) : (
            <View style={styles.favoritesList}>
              {favorites.slice(0, 5).map((channel) => (
                <View key={channel.id} style={styles.favoriteItem}>
                  <View style={styles.favoriteIcon}>
                    <Tv size={16} color="#6366f1" />
                  </View>
                  <Text style={styles.favoriteName} numberOfLines={1}>
                    {channel.displayName}
                  </Text>
                  <TouchableOpacity 
                    onPress={() => removeFromFavorites(channel.id)}
                    style={styles.removeBtn}
                  >
                    <Trash2 size={14} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              ))}
              {favorites.length > 5 && (
                <Text style={styles.moreText}>
                  +{favorites.length - 5} more favorites
                </Text>
              )}
            </View>
          )}
        </View>

        {/* App Preferences Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Moon size={18} color="#f59e0b" />
            <Text style={styles.sectionTitle}>Preferences</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <View style={[styles.settingIcon, { backgroundColor: 'rgba(99, 102, 241, 0.1)' }]}>
                <Moon size={20} color="#6366f1" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Dark Theme</Text>
                <Text style={styles.settingDescription}>Always on</Text>
              </View>
            </View>
            <View style={styles.toggleOn}>
              <Text style={styles.toggleText}>On</Text>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingItemLeft}>
              <View style={[styles.settingIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                <Volume2 size={20} color="#10b981" />
              </View>
              <View>
                <Text style={styles.settingLabel}>Auto-play</Text>
                <Text style={styles.settingDescription}>Play channels on selection</Text>
              </View>
            </View>
            <View style={styles.toggleOn}>
              <Text style={styles.toggleText}>On</Text>
            </View>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Info size={18} color="#888" />
            <Text style={styles.sectionTitle}>About</Text>
          </View>

          <View style={styles.aboutCard}>
            <View style={styles.aboutLogo}>
              <Tv size={28} color="#6366f1" />
            </View>
            <Text style={styles.aboutName}>Quantum Stream</Text>
            <Text style={styles.aboutVersion}>Version 2.0.0</Text>
            <Text style={styles.aboutDescription}>
              Premium IPTV Experience
            </Text>
            {playlistUrl && (
              <Text style={styles.playlistUrl} numberOfLines={1}>
                Playlist: {playlistUrl || 'Demo Mode'}
              </Text>
            )}
          </View>
        </View>

        <View style={{ height: 40 }} />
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  settingDescription: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  badge: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#6366f1',
    fontSize: 13,
    fontWeight: '700',
  },
  statusMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    gap: 8,
  },
  statusSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  statusError: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    color: '#fff',
  },
  emptyState: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 12,
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtext: {
    color: '#555',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  favoritesList: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  favoriteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    gap: 10,
  },
  favoriteIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteName: {
    flex: 1,
    fontSize: 13,
    color: '#fff',
  },
  removeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    padding: 12,
  },
  toggleOn: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
  },
  aboutCard: {
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.1)',
  },
  aboutLogo: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  aboutName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  aboutVersion: {
    fontSize: 12,
    color: '#6366f1',
    marginTop: 4,
  },
  aboutDescription: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
  },
  playlistUrl: {
    fontSize: 11,
    color: '#555',
    marginTop: 8,
    maxWidth: '100%',
  },
});
