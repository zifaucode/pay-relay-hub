import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Modal, TextInput, Share, Image, NativeModules, ImageBackground } from 'react-native';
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
        httpMethod: await AsyncStorage.getItem('@http_method'),
        customHeaders: await AsyncStorage.getItem('@custom_headers'),
        payloadTemplate: await AsyncStorage.getItem('@payload_template'),
        websocketUrl: await AsyncStorage.getItem('@websocket_url'),
        enableWebsocket: await AsyncStorage.getItem('@enable_websocket'),
        enableWebhook: await AsyncStorage.getItem('@enable_webhook'),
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
        if (data.config.httpMethod) await AsyncStorage.setItem('@http_method', data.config.httpMethod);
        if (data.config.customHeaders) await AsyncStorage.setItem('@custom_headers', data.config.customHeaders);
        if (data.config.payloadTemplate) await AsyncStorage.setItem('@payload_template', data.config.payloadTemplate);
        if (data.config.websocketUrl) await AsyncStorage.setItem('@websocket_url', data.config.websocketUrl);
        if (data.config.enableWebsocket) await AsyncStorage.setItem('@enable_websocket', data.config.enableWebsocket);
        if (data.config.enableWebhook) await AsyncStorage.setItem('@enable_webhook', data.config.enableWebhook);
      }

      // Restore Logs
      if (data.logs && data.logs.length > 0) {
        const db = await getDBConnection();
        await db.executeSql('DELETE FROM logs');

        for (const log of data.logs) {
          await db.executeSql(
            'INSERT INTO logs (package_name, title, body, webhook_url, http_status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
            [log.package_name, log.title, log.body || log.text || '', log.webhook_url || 'Restored', log.http_status || 200, log.created_at || new Date().toISOString()]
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
      <ImageBackground 
        source={require('../../assets/images/header_bg.jpg')} 
        style={styles.header}
        imageStyle={styles.headerImage}
      >
        <Text style={styles.title}>Setting</Text>
      </ImageBackground>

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
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerImage: {
    opacity: 0.25,
  },
  title: { fontSize: 22, fontWeight: '600', color: '#0F172A', textAlign: 'center' },
  scrollContainer: { padding: 24, paddingBottom: 40 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 12, marginTop: 16, textTransform: 'uppercase', letterSpacing: 1 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIconImage: { width: 24, height: 24, marginRight: 16, resizeMode: 'contain' },
  menuText: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  menuArrow: { fontSize: 20, color: '#94A3B8', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#F8FAFC', marginLeft: 60 },
  versionText: { textAlign: 'center', marginTop: 40, fontSize: 12, color: '#94A3B8', fontWeight: '500', letterSpacing: 1 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.7)', justifyContent: 'center', padding: 24 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 8, letterSpacing: -0.3 },
  modalSubtitle: { fontSize: 13, color: '#64748B', marginBottom: 24, lineHeight: 20 },
  modalInput: { backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#F1F5F9', borderRadius: 8, height: 160, padding: 16, textAlignVertical: 'top', fontSize: 13, color: '#0F172A', marginBottom: 24, fontFamily: 'monospace' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  modalCancelBtn: { paddingVertical: 12, paddingHorizontal: 16, marginRight: 8 },
  modalCancelText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  modalRestoreBtn: { backgroundColor: '#4fbab3', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  modalRestoreText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});

export default SettingsScreen;
