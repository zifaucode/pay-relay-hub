import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, RefreshControl, ImageBackground } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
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
    } catch (e: any) {
      console.log('Belum ada data log', e.message);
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
      <ImageBackground 
        source={require('../../assets/images/header_bg.jpg')} 
        style={styles.header}
        imageStyle={styles.headerImage}
      >
        <Text style={styles.title}>Logs</Text>
        {logs.length > 0 ? (
          <TouchableOpacity onPress={handleClearLogs} activeOpacity={0.7} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.clearBtn, { backgroundColor: '#FAFAFA' }]}>
            <Text style={[styles.clearText, { color: '#94A3B8' }]}>Clear</Text>
          </View>
        )}
      </ImageBackground>
      <FlatList
        data={logs}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchLogs} colors={['#4fbab3']} />}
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
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingTop: 16, 
    paddingBottom: 24, 
    backgroundColor: '#F0F9F9',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  headerImage: {
    opacity: 0.25,
  },
  title: { fontSize: 22, fontWeight: '600', color: '#0F172A', textAlign: 'center' },
  clearBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FAFAFA', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#F1F5F9' },
  clearText: { color: '#EF4444', fontWeight: '600', fontSize: 13 },
  listContainer: { padding: 24, paddingBottom: 100 },
  logCard: { backgroundColor: '#FAFAFA', padding: 16, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  logTitle: { fontWeight: '700', fontSize: 14, color: '#0F172A', flex: 1, letterSpacing: -0.2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginLeft: 8 },
  badgeText: { fontWeight: '700', fontSize: 11, letterSpacing: 0.5 },
  logBody: { color: '#475569', fontSize: 13, marginBottom: 12, lineHeight: 20 },
  logFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  logMeta: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#94A3B8', fontSize: 14 }
});

export default LogsScreen;
