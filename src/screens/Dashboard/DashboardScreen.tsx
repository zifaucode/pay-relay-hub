import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image, RefreshControl } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import RNAndroidNotificationListener from 'react-native-android-notification-listener';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { startBackgroundService, stopBackgroundService, isServiceRunning } from '../../services/BackgroundService';
import { getDBConnection } from '../../utils/database';

const DashboardScreen = ({ navigation }: any) => {
  const [isServiceActive, setIsServiceActive] = useState(false);
  const [stats, setStats] = useState({ totalSukses: '00', totalDiteruskan: '00', webhookUrl: '' });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const url = await AsyncStorage.getItem('@webhook_url');
      const db = await getDBConnection();
      
      // Total Sukses (Semua waktu)
      const successResults = await db.executeSql('SELECT COUNT(*) as count FROM logs WHERE http_status >= 200 AND http_status < 300');
      const totalSukses = successResults[0]?.rows?.item(0)?.count || 0;

      // Total Diteruskan Hari Ini (Semua status hari ini)
      const todayResults = await db.executeSql("SELECT COUNT(*) as count FROM logs WHERE date(created_at, 'localtime') = date('now', 'localtime')");
      const totalHariIni = todayResults[0]?.rows?.item(0)?.count || 0;

      setStats({
        totalSukses: totalSukses.toString(),
        totalDiteruskan: totalHariIni.toString(),
        webhookUrl: url || 'Belum dikonfigurasi'
      });

      // Ambil 3 riwayat terbaru
      const logResults = await db.executeSql('SELECT * FROM logs ORDER BY created_at DESC LIMIT 3');
      const loadedLogs = [];
      if (logResults[0]?.rows?.length) {
        for (let i = 0; i < logResults[0].rows.length; i++) {
          loadedLogs.push(logResults[0].rows.item(i));
        }
      }
      
      // Tampilkan Mock Data (seperti UI design) jika Database kosong
      if (loadedLogs.length === 0) {
        setRecentActivities([
          { id: 1, package_name: 'Bank BCA', title: 'Rp 2.500.000', created_at: 'Hari ini, 14:32' },
          { id: 2, package_name: 'GoPay', title: 'Rp 150.000', created_at: 'Hari ini, 11:15' },
          { id: 3, package_name: 'OVO', title: 'Rp 50.000', created_at: 'Kemarin, 19:45' },
        ]);
      } else {
        setRecentActivities(loadedLogs);
      }
    } catch (e: any) {
      console.log('Menunggu inisialisasi data...', e.message);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  useEffect(() => {
    setIsServiceActive(isServiceRunning());
    loadData();
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [loadData, navigation]);

  const toggleService = async () => {
    const newValue = !isServiceActive;
    if (newValue) {
      const status = await RNAndroidNotificationListener.getPermissionStatus();
      if (status !== 'authorized') {
        Alert.alert('Izin Diperlukan', 'Izinkan Notification Access di pengaturan.');
        RNAndroidNotificationListener.requestPermission();
        return;
      }
      const started = await startBackgroundService();
      if (started) setIsServiceActive(true);
    } else {
      const stopped = await stopBackgroundService();
      if (stopped) setIsServiceActive(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER (APP BAR) */}
      <View style={styles.header}>
        {/* Decorative Elements */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        <View style={styles.decorativeCircle4} />

        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/images/logo_transparent.png')} 
            style={styles.headerLogoImage} 
            resizeMode="contain"
          />
          <Text style={styles.logoSubText}>PAY RELAY HUB</Text>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0D9488']} />}
      >
        
        {/* CARD STATUS JEMBATAN */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusTitle}>Status Jembatan</Text>
            <View style={styles.statusSubContainer}>
              <View style={[styles.statusDot, { backgroundColor: isServiceActive ? '#10B981' : '#94A3B8' }]} />
              <Text style={styles.statusSubtitle}>{isServiceActive ? 'Sistem Aktif & Memonitor' : 'Sistem Non-Aktif'}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={toggleService} activeOpacity={0.8} style={[styles.toggleBg, { backgroundColor: isServiceActive ? '#0D9488' : '#E2E8F0', justifyContent: isServiceActive ? 'flex-end' : 'flex-start' }]}>
            <View style={styles.toggleThumb}>
              {isServiceActive && <Text style={styles.toggleCheck}>✓</Text>}
            </View>
          </TouchableOpacity>
        </View>

        {/* STATS 2 KOLOM */}
        <View style={styles.statsRow}>
          {/* Box Kiri: Total Sukses */}
          <View style={styles.statBox}>
            <View style={styles.statBoxHeader}>
              <Image source={require('../../assets/images/icon_success.webp')} style={styles.statBoxIcon} />
              <Text style={styles.statBoxTitle}>Total Sukses</Text>
            </View>
            <Text style={styles.statBoxNumber}>{stats.totalSukses}</Text>
          </View>

          {/* Box Kanan: Diteruskan */}
          <View style={styles.statBox}>
            <View style={styles.statBoxHeader}>
              <Image source={require('../../assets/images/icon_forward.webp')} style={styles.statBoxIcon} />
              <Text style={styles.statBoxTitle}>Diteruskan{'\n'}Hari Ini</Text>
            </View>
            <Text style={styles.statBoxNumber}>{stats.totalDiteruskan}</Text>
          </View>
        </View>

        {/* WEBHOOK AKTIF */}
        <View style={styles.webhookCard}>
          <View style={styles.webhookHeader}>
            <View style={styles.webhookTitleRow}>
              <Text style={styles.iconLink}>🔗</Text>
              <Text style={styles.webhookTitle}>Webhook Aktif</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Webhook')}>
              <Text style={styles.iconEdit}>✎</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.webhookInputBox}>
            <Text style={styles.webhookUrlText} numberOfLines={1} ellipsizeMode="tail">
              {stats.webhookUrl}
            </Text>
            <Text style={styles.iconCopy}>⎘</Text>
          </View>
        </View>

        {/* AKTIVITAS TERAKHIR */}
        <View style={styles.activitiesHeader}>
          <Text style={styles.activitiesTitle}>Aktivitas Terakhir</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Logs')}>
            <Text style={styles.activitiesSeeAll}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.activitiesList}>
          {recentActivities.map((act, index) => {
            // Coba ambil inisial dari package atau mock name
            const nama = act.package_name || act.title || 'U';
            const initial = nama.charAt(0).toUpperCase();
            return (
              <View key={index} style={[styles.activityItem, index !== recentActivities.length - 1 && styles.activityBorder]}>
                <View style={styles.activityLeft}>
                  <View style={styles.activityInitialCircle}>
                    <Text style={styles.activityInitialText}>{initial}</Text>
                  </View>
                  <View>
                    <Text style={styles.activityName}>{nama}</Text>
                    <Text style={styles.activityDate}>{act.created_at}</Text>
                  </View>
                </View>
                <View style={styles.activityRight}>
                  {/* Di db kita tidak punya amount, jadi render title (atau body) untuk sementara. Jika ini mock, title adalah amount */}
                  <Text style={styles.activityAmount}>{act.title}</Text>
                  <View style={styles.activityPill}>
                    <Text style={styles.activityPillText}>Diteruskan</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  
  header: { 
    width: '100%',
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#E2E8F0', 
    paddingTop: 8, 
    paddingBottom: 12, 
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30, 
    overflow: 'hidden' 
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#0D9488',
    opacity: 0.08,
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#0D9488',
    opacity: 0.08,
  },
  decorativeCircle3: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0D9488',
    opacity: 0.1,
  },
  decorativeCircle4: {
    position: 'absolute',
    bottom: 20,
    right: 40,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0D9488',
    opacity: 0.1,
  },
  logoContainer: { alignItems: 'center', justifyContent: 'center' },
  headerLogoImage: { width: 115, height: 115, marginTop: -30, marginBottom: -30 },
  logoSubText: { fontSize: 11, fontWeight: '700', color: '#0D9488', letterSpacing: 2, marginTop: 4 },
  
  scrollContainer: { padding: 20, paddingBottom: 40 },
  
  statusCard: { backgroundColor: '#F0FDFA', borderRadius: 20, padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, overflow: 'hidden' },
  statusTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginBottom: 8, letterSpacing: -0.3 },
  statusSubContainer: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  statusSubtitle: { fontSize: 14, color: '#475569', fontWeight: '500' },
  toggleBg: { width: 64, height: 34, borderRadius: 17, padding: 3, flexDirection: 'row', alignItems: 'center' },
  toggleThumb: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2, elevation: 2 },
  toggleCheck: { color: '#0D9488', fontWeight: 'bold', fontSize: 16 },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, borderColor: '#E2E8F0', borderWidth: 1, marginHorizontal: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  statBoxHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  statBoxIcon: { width: 34, height: 34, resizeMode: 'contain', marginRight: 10 },
  statBoxTitle: { fontSize: 14, color: '#475569', fontWeight: '600', flex: 1, lineHeight: 20 },
  statBoxNumber: { fontSize: 34, fontWeight: '700', color: '#1E293B', marginBottom: 6, letterSpacing: -0.5 },
  statBoxPercent: { fontSize: 18, color: '#475569', fontWeight: '600' },
  statBoxFooter: { fontSize: 13, color: '#0D9488', fontWeight: '600', marginTop: 4 },
  statBoxFooterGrey: { fontSize: 13, color: '#64748B', marginTop: 4 },

  webhookCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, borderColor: '#E2E8F0', borderWidth: 1, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  webhookHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  webhookTitleRow: { flexDirection: 'row', alignItems: 'center' },
  iconLink: { fontSize: 18, marginRight: 8, color: '#0D9488' },
  webhookTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B' },
  iconEdit: { fontSize: 18, color: '#0D9488', fontWeight: 'bold' },
  webhookInputBox: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#E2E8F0' },
  webhookUrlText: { flex: 1, fontSize: 14, color: '#334155', marginRight: 12, fontFamily: 'monospace', letterSpacing: -0.3 },
  iconCopy: { fontSize: 18, color: '#64748B' },

  activitiesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  activitiesTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B', letterSpacing: -0.5 },
  activitiesSeeAll: { fontSize: 14, fontWeight: '600', color: '#0D9488' },
  
  activitiesList: { backgroundColor: '#FFFFFF', borderRadius: 20, borderColor: '#E2E8F0', borderWidth: 1, overflow: 'hidden', paddingVertical: 4 },
  activityItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16 },
  activityBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  activityLeft: { flexDirection: 'row', alignItems: 'center' },
  activityInitialCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#F0FDFA', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  activityInitialText: { color: '#0D9488', fontSize: 18, fontWeight: '700' },
  activityName: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
  activityDate: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  activityRight: { alignItems: 'flex-end' },
  activityAmount: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  activityPill: { backgroundColor: '#F0FDFA', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  activityPillText: { fontSize: 11, fontWeight: '700', color: '#0D9488' },
});

export default DashboardScreen;
