import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Modal, TextInput, Share, Image, NativeModules } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDBConnection } from '../../utils/database';

const SettingsScreen = ({ navigation }: any) => {
  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [restoreData, setRestoreData] = useState('');

  const handleBatteryOpt = async () => {
    try {
      const isIgnoring = await NativeModules.BatteryOptModule.isIgnoringBatteryOptimizations();
      if (isIgnoring) {
        Alert.alert('Aman!', 'Aplikasi sudah dikecualikan dari Penghemat Baterai. Layanan akan berjalan lancar di latar belakang.');
      } else {
        Alert.alert(
          'Izin Diperlukan',
          'Untuk menjaga aplikasi tetap berjalan 24 jam, izinkan aplikasi ini untuk mengabaikan Penghemat Baterai di pengaturan yang akan terbuka.',
          [
            { text: 'Batal', style: 'cancel' },
            { 
              text: 'Buka Pengaturan', 
              onPress: () => NativeModules.BatteryOptModule.requestIgnoreBatteryOptimizations() 
            }
          ]
        );
      }
    } catch (e) {
      Alert.alert('Info', 'Fitur ini tidak didukung pada perangkat ini.');
    }
  };

  const handleDndAccess = async () => {
    try {
      const isGranted = await NativeModules.BatteryOptModule.isDndAccessGranted();
      if (isGranted) {
        Alert.alert('Aman!', 'Akses Jangan Ganggu (DND) sudah diberikan. Aplikasi dapat membaca notifikasi bahkan saat mode DND aktif.');
      } else {
        Alert.alert(
          'Akses DND Diperlukan',
          'Untuk membaca notifikasi saat mode Jangan Ganggu (Do Not Disturb) aktif, izinkan Akses DND di pengaturan.',
          [
            { text: 'Batal', style: 'cancel' },
            {
              text: 'Buka Pengaturan',
              onPress: () => NativeModules.BatteryOptModule.requestDndAccess()
            }
          ]
        );
      }
    } catch (e) {
      Alert.alert('Info', 'Fitur DND tidak didukung di perangkat ini.');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Aplikasi?',
      'Semua data aktivitas (logs), pengaturan webhook, dan status jembatan akan dihapus permanen.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            const db = await getDBConnection();
            await db.executeSql('DELETE FROM logs');
            Alert.alert('Sukses', 'Aplikasi telah dikembalikan ke kondisi awal.');
          }
        }
      ]
    );
  };

  const handleBackup = async () => {
    try {
      const db = await getDBConnection();
      const results = await db.executeSql('SELECT * FROM logs');
      const logs = [];
      for (let i = 0; i < results[0].rows.length; i++) {
        logs.push(results[0].rows.item(i));
      }

      const config = {
        targetPackage: await AsyncStorage.getItem('@target_package'),
        webhookUrl: await AsyncStorage.getItem('@webhook_url'),
        customHeaders: await AsyncStorage.getItem('@custom_headers')
      };

      const backupObj = {
        app: 'PayRelayHub',
        timestamp: new Date().toISOString(),
        logs,
        config
      };

      const jsonString = JSON.stringify(backupObj);

      await Share.share({
        message: jsonString,
        title: 'Backup Data Pay Relay Hub'
      });
    } catch (e) {
      Alert.alert('Error', 'Gagal membuat backup data.');
    }
  };

  const handleRestore = async () => {
    try {
      if (!restoreData.trim()) {
        Alert.alert('Error', 'Data restore kosong.');
        return;
      }
      const data = JSON.parse(restoreData);
      if (data.app !== 'PayRelayHub') {
        Alert.alert('Error', 'Format data tidak valid atau bukan dari aplikasi ini.');
        return;
      }

      // Restore Config
      if (data.config) {
        if (data.config.targetPackage) await AsyncStorage.setItem('@target_package', data.config.targetPackage);
        if (data.config.webhookUrl) await AsyncStorage.setItem('@webhook_url', data.config.webhookUrl);
        if (data.config.customHeaders) await AsyncStorage.setItem('@custom_headers', data.config.customHeaders);
      }

      // Restore Logs
      if (data.logs && data.logs.length > 0) {
        const db = await getDBConnection();
        await db.executeSql('DELETE FROM logs');

        for (const log of data.logs) {
          await db.executeSql(
            'INSERT INTO logs (package_name, title, text, http_status, response_body, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [log.package_name, log.title, log.text, log.http_status, log.response_body, log.created_at]
          );
        }
      }

      setRestoreModalVisible(false);
      setRestoreData('');
      Alert.alert('Sukses', 'Data berhasil dikembalikan (Restore)!');
    } catch (e) {
      Alert.alert('Error', 'Gagal merestore data. Pastikan format teks JSON benar dan tidak terpotong.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* Dekorasi Ombak Melengkung */}
        <View style={styles.headerDecoration1} />
        <View style={styles.headerDecoration2} />
        <View style={styles.headerDecoration3} />
        
        <Text style={styles.title}>Setting</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

        <Text style={styles.sectionTitle}>Data & Penyimpanan</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={handleBackup}>
            <View style={styles.menuItemLeft}>
              <Image source={require('../../assets/images/icon_backup.webp')} style={styles.menuIconImage} />
              <Text style={styles.menuText}>Backup Data Lokal</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={() => setRestoreModalVisible(true)}>
            <View style={styles.menuItemLeft}>
              <Image source={require('../../assets/images/icon_restore.webp')} style={styles.menuIconImage} />
              <Text style={styles.menuText}>Restore Data</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Umum</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={handleBatteryOpt}>
            <View style={styles.menuItemLeft}>
              <Image source={require('../../assets/images/icon_settings.webp')} style={styles.menuIconImage} />
              <Text style={styles.menuText}>Izin Baterai (Wajib)</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={handleDndAccess}>
            <View style={styles.menuItemLeft}>
              <Image source={require('../../assets/images/icon_settings.webp')} style={styles.menuIconImage} />
              <Text style={styles.menuText}>Akses DND (opsional)</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Tentang Pengembang', 'Aplikasi Pay Relay Hub\nVersi 0.0.1\nDikembangkan oleh ZIFAUCODE.')}>
            <View style={styles.menuItemLeft}>
              <Image source={require('../../assets/images/icon_about.webp')} style={styles.menuIconImage} />
              <Text style={styles.menuText}>Tentang Pengembang</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Zona Bahaya</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={handleReset}>
            <View style={styles.menuItemLeft}>
              <Image source={require('../../assets/images/icon_reset.webp')} style={styles.menuIconImage} />
              <Text style={[styles.menuText, { color: '#EF4444' }]}>Reset Aplikasi (Hapus Semua)</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Pay Relay Hub v0.0.1</Text>
      </ScrollView>

      {/* Restore Modal */}
      <Modal visible={restoreModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Restore Data</Text>
            <Text style={styles.modalSubtitle}>Tempelkan kode teks backup (JSON) Anda ke dalam kotak di bawah ini.</Text>

            <TextInput
              style={styles.modalInput}
              multiline
              placeholder='Paste data backup di sini...'
              placeholderTextColor="#94A3B8"
              value={restoreData}
              onChangeText={setRestoreData}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setRestoreModalVisible(false)}>
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalRestoreBtn} onPress={handleRestore}>
                <Text style={styles.modalRestoreText}>Restore Data</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#0D9488',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  headerDecoration1: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(255, 255, 255, 0.1)', top: -80, right: -80 },
  headerDecoration2: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255, 255, 255, 0.08)', top: 40, right: -50 },
  headerDecoration3: { position: 'absolute', width: 350, height: 350, borderRadius: 175, backgroundColor: 'rgba(255, 255, 255, 0.04)', top: -150, right: 30 },
  title: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', zIndex: 1 },
  scrollContainer: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#94A3B8', marginBottom: 8, marginTop: 16, marginLeft: 16, textTransform: 'uppercase', letterSpacing: 1 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIconImage: { width: 26, height: 26, marginRight: 18, resizeMode: 'contain' },
  menuText: { fontSize: 16, fontWeight: '500', color: '#334155', letterSpacing: 0.2 },
  menuArrow: { fontSize: 22, color: '#CBD5E1', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#F8FAFC', marginLeft: 64 },
  versionText: { textAlign: 'center', marginTop: 30, fontSize: 13, color: '#94A3B8', fontWeight: '500', letterSpacing: 0.5 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#1E293B', marginBottom: 8 },
  modalSubtitle: { fontSize: 14, color: '#64748B', marginBottom: 20, lineHeight: 20 },
  modalInput: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, height: 160, padding: 16, textAlignVertical: 'top', fontSize: 14, color: '#1E293B', marginBottom: 24, fontFamily: 'monospace' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  modalCancelBtn: { paddingVertical: 10, paddingHorizontal: 16, marginRight: 8 },
  modalCancelText: { color: '#64748B', fontWeight: '700', fontSize: 15 },
  modalRestoreBtn: { backgroundColor: '#0D9488', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  modalRestoreText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});

export default SettingsScreen;
