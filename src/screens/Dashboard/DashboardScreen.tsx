import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { RNAndroidNotificationListener } from 'react-native-android-notification-listener';
import { startBackgroundService, stopBackgroundService, isServiceRunning } from '../../services/BackgroundService';
import { getDBConnection } from '../../utils/database';

const DashboardScreen = () => {
  const [isServiceActive, setIsServiceActive] = useState(false);
  const [stats, setStats] = useState({ caught: 0, success: 0, failed: 0 });

  const loadStats = useCallback(async () => {
    try {
      const db = await getDBConnection();
      const results = await db.executeSql('SELECT http_status, COUNT(*) as count FROM logs GROUP BY http_status');
      
      let success = 0;
      let failed = 0;
      
      if (results[0]?.rows?.length) {
        for (let i = 0; i < results[0].rows.length; i++) {
          const row = results[0].rows.item(i);
          if (row.http_status >= 200 && row.http_status < 300) {
            success += row.count;
          } else {
            failed += row.count;
          }
        }
      }
      
      setStats({
        caught: success + failed,
        success,
        failed
      });
    } catch (e) {
      console.error('Failed to load stats', e);
    }
  }, []);

  useEffect(() => {
    setIsServiceActive(isServiceRunning());
    loadStats();
  }, [loadStats]);

  const toggleService = async (value: boolean) => {
    if (value) {
      const status = await RNAndroidNotificationListener.getPermissionStatus();
      if (status !== 'authorized') {
        Alert.alert(
          'Izin Diperlukan',
          'Anda harus memberikan izin akses notifikasi untuk aplikasi ini agar dapat meneruskan pesan pembayaran.',
          [
            { text: 'Batal', style: 'cancel' },
            { 
              text: 'Buka Pengaturan', 
              onPress: () => RNAndroidNotificationListener.requestPermission() 
            }
          ]
        );
        return;
      }

      const started = await startBackgroundService();
      if (started) {
        setIsServiceActive(true);
      } else {
        Alert.alert('Error', 'Gagal memulai background service.');
      }
    } else {
      const stopped = await stopBackgroundService();
      if (stopped) {
        setIsServiceActive(false);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Halo, Admin</Text>
          <Text style={styles.title}>Dashboard</Text>
        </View>

        <View style={styles.serviceCard}>
          <View style={styles.serviceInfo}>
            <Text style={styles.serviceTitle}>Background Listener</Text>
            <Text style={styles.serviceStatus}>
              Status: <Text style={isServiceActive ? styles.textActive : styles.textInactive}>{isServiceActive ? 'Berjalan' : 'Berhenti'}</Text>
            </Text>
          </View>
          <Switch
            trackColor={{ false: '#CBD5E1', true: '#2DD4BF' }}
            thumbColor={isServiceActive ? '#0D9488' : '#F8FAFC'}
            onValueChange={toggleService}
            value={isServiceActive}
          />
        </View>

        <Text style={styles.sectionTitle}>Statistik Hari Ini</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderColor: '#3B82F6' }]}>
            <Text style={styles.statNumber}>{stats.caught}</Text>
            <Text style={styles.statLabel}>Ditangkap</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#10B981' }]}>
            <Text style={styles.statNumber}>{stats.success}</Text>
            <Text style={styles.statLabel}>Sukses Relay</Text>
          </View>
          <View style={[styles.statCard, { borderColor: '#EF4444' }]}>
            <Text style={styles.statNumber}>{stats.failed}</Text>
            <Text style={styles.statLabel}>Gagal Relay</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Informasi Sistem</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Database Size</Text>
            <Text style={styles.infoValue}>0 KB</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Target App</Text>
            <Text style={styles.infoValue}>Tersimpan di Webhook Setup</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContainer: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  serviceStatus: {
    fontSize: 14,
    color: '#64748B',
  },
  textActive: {
    color: '#0D9488',
    fontWeight: '600',
  },
  textInactive: {
    color: '#94A3B8',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
});

export default DashboardScreen;
