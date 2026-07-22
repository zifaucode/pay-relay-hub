import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { getDBConnection } from '../../utils/database';

const LogsScreen = () => {
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      setRefreshing(true);
      const db = await getDBConnection();
      const results = await db.executeSql('SELECT * FROM logs ORDER BY created_at DESC LIMIT 100');
      
      const loadedLogs = [];
      if (results[0]?.rows?.length) {
        for (let i = 0; i < results[0].rows.length; i++) {
          loadedLogs.push(results[0].rows.item(i));
        }
      }
      setLogs(loadedLogs as any);
    } catch (e) {
      console.error('Failed to load logs', e);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleClearLogs = () => {
    if (logs.length === 0) return;
    Alert.alert(
      'Hapus Semua Log?',
      'Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive', 
          onPress: async () => {
            try {
              const db = await getDBConnection();
              await db.executeSql('DELETE FROM logs');
              setLogs([]);
            } catch (e) {
              Alert.alert('Error', 'Gagal menghapus log');
            }
          } 
        }
      ]
    );
  };

  const renderItem = ({ item }: any) => {
    const isSuccess = item.http_status >= 200 && item.http_status < 300;
    return (
      <View style={styles.logCard}>
        <View style={styles.logHeader}>
          <Text style={styles.logTitle}>{item.title}</Text>
          <View style={[styles.badge, { backgroundColor: isSuccess ? '#D1FAE5' : '#FEE2E2' }]}>
            <Text style={[styles.badgeText, { color: isSuccess ? '#10B981' : '#EF4444' }]}>
              {item.http_status || 'ERR'}
            </Text>
          </View>
        </View>
        <Text style={styles.logBody}>{item.body}</Text>
        <View style={styles.logFooter}>
          <Text style={styles.logMeta}>{item.package_name}</Text>
          <Text style={styles.logMeta}>{item.created_at}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Riwayat Log</Text>
        <TouchableOpacity onPress={handleClearLogs} activeOpacity={0.7}>
          <Text style={[styles.clearText, logs.length === 0 && { color: '#94A3B8' }]}>Clear</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={logs}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchLogs} colors={['#0D9488']} />}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Belum ada riwayat notifikasi.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  title: { fontSize: 24, fontWeight: '800', color: '#1E293B' },
  clearText: { color: '#EF4444', fontWeight: '600', fontSize: 16 },
  listContainer: { padding: 16, paddingBottom: 100 },
  logCard: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  logTitle: { fontWeight: '700', fontSize: 16, color: '#0F172A', flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginLeft: 8 },
  badgeText: { fontWeight: 'bold', fontSize: 12 },
  logBody: { color: '#64748B', fontSize: 14, marginBottom: 12, lineHeight: 20 },
  logFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  logMeta: { fontSize: 12, color: '#94A3B8' },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#94A3B8', fontSize: 16 }
});

export default LogsScreen;
