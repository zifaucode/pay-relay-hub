import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, FlatList, ActivityIndicator, NativeModules, Image } from 'react-native';

const { InstalledApps } = NativeModules;

interface AppInfo {
  packageName: string;
  appName: string;
  icon?: string;
}

interface AppPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (packageName: string) => void;
}

const AppPickerModal: React.FC<AppPickerModalProps> = ({ visible, onClose, onSelect }) => {
  const [apps, setApps] = useState<AppInfo[]>([]);
  const [filteredApps, setFilteredApps] = useState<AppInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible) {
      loadApps();
    }
  }, [visible]);

  const loadApps = async () => {
    setLoading(true);
    try {
      if (InstalledApps) {
        const installedApps: AppInfo[] = await InstalledApps.getApps();
        const sorted = installedApps.sort((a, b) => a.appName.localeCompare(b.appName));
        setApps(sorted);
        setFilteredApps(sorted);
      } else {
        console.warn("InstalledApps Native Module not found!");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredApps(apps);
    } else {
      const lower = text.toLowerCase();
      const filtered = apps.filter(app => 
        app.appName.toLowerCase().includes(lower) || 
        app.packageName.toLowerCase().includes(lower)
      );
      setFilteredApps(filtered);
    }
  };

  const renderItem = ({ item }: { item: AppInfo }) => (
    <TouchableOpacity 
      style={styles.itemContainer} 
      onPress={() => {
        onSelect(item.packageName);
        setSearchQuery('');
        onClose();
      }}
      activeOpacity={0.7}
    >
      <View style={styles.itemIconPlaceholder}>
        {item.icon ? (
          <Image source={{ uri: `data:image/png;base64,${item.icon}` }} style={styles.appIcon} />
        ) : (
          <Text style={styles.itemIconText}>{item.appName.charAt(0).toUpperCase()}</Text>
        )}
      </View>
      <View style={styles.itemTextContainer}>
        <Text style={styles.appName} numberOfLines={1}>{item.appName}</Text>
        <Text style={styles.packageName} numberOfLines={1}>{item.packageName}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Pilih Aplikasi</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Tutup</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama aplikasi..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={handleSearch}
            autoCorrect={false}
          />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0D9488" />
            <Text style={styles.loadingText}>Memuat daftar aplikasi...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredApps}
            keyExtractor={(item) => item.packageName}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            initialNumToRender={20}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Tidak ada aplikasi ditemukan.</Text>
            }
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  closeBtn: { padding: 5 },
  closeBtnText: { color: '#4fbab3', fontWeight: '600', fontSize: 16 },
  searchContainer: { padding: 16, backgroundColor: '#FFFFFF' },
  searchInput: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  listContainer: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 10 },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  itemIconPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  appIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  itemIconText: { fontSize: 20, fontWeight: 'bold', color: '#4fbab3' },
  itemTextContainer: { flex: 1 },
  appName: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  packageName: { fontSize: 12, color: '#64748B' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#64748B' },
  emptyText: { textAlign: 'center', color: '#64748B', marginTop: 40 },
});

export default AppPickerModal;
