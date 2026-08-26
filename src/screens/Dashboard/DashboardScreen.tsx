import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image, RefreshControl, ImageBackground } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import RNAndroidNotificationListener from 'react-native-android-notification-listener';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { startBackgroundService, stopBackgroundService, isServiceRunning } from '../../services/BackgroundService';
import { getDBConnection, initDB } from '../../utils/database';

const DashboardScreen = ({ navigation }: any) => {
  const [isServiceActive, setIsServiceActive] = useState(false);
  const [stats, setStats] = useState({ totalSukses: '00', totalDiteruskan: '00', webhookUrl: '' });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [debugText, setDebugText] = useState('Loading debug info...');

  const loadData = useCallback(async () => {
    try {
      await initDB(); // Pastikan tabel selalu dibuat sebelum kita melakukan query
      const url = await AsyncStorage.getItem('@webhook_url');
      const wsUrl = await AsyncStorage.getItem('@websocket_url');
      const isWs = await AsyncStorage.getItem('@enable_websocket');

      let endpointDisplay = url || '';
      if (isWs === 'true' && wsUrl) {
        endpointDisplay = endpointDisplay ? `${endpointDisplay} | WS: ${wsUrl}` : `WS: ${wsUrl}`;
      }
      if (!endpointDisplay) endpointDisplay = 'Belum dikonfigurasi';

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
        webhookUrl: endpointDisplay
      });

      // Ambil 3 riwayat terbaru
      const logResults = await db.executeSql('SELECT * FROM logs ORDER BY created_at DESC LIMIT 3');
      const loadedLogs = [];
      if (logResults[0]?.rows?.length) {
        for (let i = 0; i < logResults[0].rows.length; i++) {
          loadedLogs.push(logResults[0].rows.item(i));
        }
      }
      
      setRecentActivities(loadedLogs);

      // Load Debug Info
      const dLastRun = await AsyncStorage.getItem('@debug_last_run');
      const dLastNotif = await AsyncStorage.getItem('@debug_last_notif');
      const dDbErr = await AsyncStorage.getItem('@debug_db_error');
      const dErr = await AsyncStorage.getItem('@debug_error');
      
      let debugStr = `Last Run: ${dLastRun || 'Never'}\n`;
      debugStr += `Last Notif: ${dLastNotif || 'None'}\n`;
      debugStr += `DB Error: ${dDbErr || 'None'}\n`;
      debugStr += `General Error: ${dErr || 'None'}`;
      setDebugText(debugStr);
      setIsServiceActive(isServiceRunning());

    } catch (e: any) {
      console.log('Menunggu inisialisasi data...', e.message);
      setDebugText('Error loading debug: ' + e.message);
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
      if (started) {
        setIsServiceActive(true);
        await AsyncStorage.setItem('@service_enabled', 'true');
      }
    } else {
      const stopped = await stopBackgroundService();
      if (stopped) {
        setIsServiceActive(false);
        await AsyncStorage.setItem('@service_enabled', 'false');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER (APP BAR) */}
      <ImageBackground 
        source={require('../../assets/images/header_bg.jpg')} 
        style={styles.header}
        imageStyle={styles.headerImage}
      >
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/images/logo_transparent.png')} 
            style={styles.headerLogoImage} 
            resizeMode="contain"
          />
          <Text style={styles.logoSubText}>PAY RELAY HUB</Text>
        </View>
      </ImageBackground>

      <ScrollView 
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4fbab3']} />}
      >
        
        {/* CARD STATUS JEMBATAN */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusTitle}>Status Jembatan</Text>
            <View style={styles.statusSubContainer}>
              <View style={[styles.statusDot, { backgroundColor: isServiceActive ? '#4fbab3' : '#E2E8F0' }]} />
              <Text style={styles.statusSubtitle}>{isServiceActive ? 'Sistem Aktif & Memonitor' : 'Sistem Non-Aktif'}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={toggleService} activeOpacity={0.8} style={[styles.toggleBg, { backgroundColor: isServiceActive ? '#4fbab3' : '#F1F5F9', justifyContent: isServiceActive ? 'flex-end' : 'flex-start' }]}>
            <View style={styles.toggleThumb}>
              {isServiceActive && <Text style={styles.toggleCheck}>✓</Text>}
            </View>
          </TouchableOpacity>
        </View>

        {/* STATS 2 KOLOM */}
        <View style={styles.statsRow}>
          {/* Box Kiri: Total Sukses */}
          <ImageBackground 
            source={require('../../assets/images/card_bg.jpg')} 
            style={styles.statBox} 
            imageStyle={styles.statBoxImage}
          >
            <Text style={styles.statBoxTitle}>Total Sukses</Text>
            <Text style={styles.statBoxNumber}>{stats.totalSukses}</Text>
          </ImageBackground>

          {/* Box Kanan: Diteruskan */}
          <ImageBackground 
            source={require('../../assets/images/card_bg.jpg')} 
            style={styles.statBox}
            imageStyle={styles.statBoxImage}
          >
            <Text style={styles.statBoxTitle}>Diteruskan Hari Ini</Text>
            <Text style={styles.statBoxNumber}>{stats.totalDiteruskan}</Text>
          </ImageBackground>
        </View>

        {/* WEBHOOK AKTIF */}
        <View style={styles.webhookCard}>
          <View style={styles.webhookHeader}>
            <Text style={styles.webhookTitle}>Webhook Aktif</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Webhook')}>
              <Text style={styles.iconEdit}>Ubah</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.webhookInputBox}>
            <Text style={styles.webhookUrlText} numberOfLines={1} ellipsizeMode="tail">
              {stats.webhookUrl}
            </Text>
          </View>
        </View>

        {recentActivities.length > 0 && (
          <>
            {/* AKTIVITAS TERAKHIR */}
            <View style={styles.activitiesHeader}>
              <Text style={styles.activitiesTitle}>Aktivitas Terakhir</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Logs')}>
                <Text style={styles.activitiesSeeAll}>Lihat Semua</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.activitiesList}>
              {recentActivities.map((act, index) => {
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
                      <Text style={styles.activityAmount}>{act.title}</Text>
                      <View style={styles.activityPill}>
                        <Text style={styles.activityPillText}>Diteruskan</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}



      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  
  header: { 
    width: '100%',
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#F0F9F9', // Very light mint tint
    paddingTop: 12, 
    paddingBottom: 32, 
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    overflow: 'hidden',
    // Subtle shadow to emphasize the curve
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  headerImage: {
    opacity: 0.25, // Slightly increased to stand out against the tint
  },
  logoContainer: { alignItems: 'center', justifyContent: 'center' },
  headerLogoImage: { width: 50, height: 50, marginBottom: -4 },
  logoSubText: { fontSize: 10, fontWeight: '800', color: '#4fbab3', letterSpacing: 4, marginTop: 4 },
  
  scrollContainer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  
  statusCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 12, 
    padding: 24, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 24, 
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statusTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A', marginBottom: 6, letterSpacing: -0.3 },
  statusSubContainer: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  statusSubtitle: { fontSize: 13, color: '#64748B', fontWeight: '400' },
  toggleBg: { width: 52, height: 28, borderRadius: 14, padding: 2, flexDirection: 'row', alignItems: 'center' },
  toggleThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' },
  toggleCheck: { color: '#4fbab3', fontWeight: 'bold', fontSize: 12 },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  statBox: { 
    flex: 1, 
    backgroundColor: '#FFFFFF', 
    borderRadius: 12, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: '#F1F5F9',
    marginHorizontal: 4,
    overflow: 'hidden',
  },
  statBoxImage: { borderRadius: 12, opacity: 0.15 },
  statBoxTitle: { fontSize: 12, color: '#64748B', fontWeight: '500', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  statBoxNumber: { fontSize: 32, fontWeight: '300', color: '#0F172A', letterSpacing: -1 },

  webhookCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 12, 
    padding: 24, 
    borderWidth: 1, 
    borderColor: '#F1F5F9',
    marginBottom: 32, 
  },
  webhookHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  webhookTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A', letterSpacing: -0.3 },
  iconEdit: { fontSize: 13, color: '#4fbab3', fontWeight: '600' },
  webhookInputBox: { backgroundColor: '#FAFAFA', borderRadius: 8, padding: 16, borderWidth: 1, borderColor: '#F1F5F9' },
  webhookUrlText: { fontSize: 13, color: '#475569', fontFamily: 'monospace' },

  activitiesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  activitiesTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A', letterSpacing: -0.3 },
  activitiesSeeAll: { fontSize: 13, fontWeight: '600', color: '#4fbab3' },
  
  activitiesList: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9', overflow: 'hidden' },
  activityItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20 },
  activityBorder: { borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  activityLeft: { flexDirection: 'row', alignItems: 'center' },
  activityInitialCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FAFAFA', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  activityInitialText: { color: '#4fbab3', fontSize: 16, fontWeight: '400' },
  activityName: { fontSize: 14, fontWeight: '600', color: '#0F172A', marginBottom: 4 },
  activityDate: { fontSize: 12, color: '#94A3B8', fontWeight: '400' },
  activityRight: { alignItems: 'flex-end' },
  activityAmount: { fontSize: 14, fontWeight: '500', color: '#0F172A', marginBottom: 6 },
  activityPill: { backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  activityPillText: { fontSize: 10, fontWeight: '600', color: '#64748B', letterSpacing: 0.5, textTransform: 'uppercase' },
});

export default DashboardScreen;
