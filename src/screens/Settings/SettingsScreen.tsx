import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SettingsScreen = ({ navigation }: any) => {

  const handleReset = () => {
    Alert.alert(
      'Reset Aplikasi?',
      'Semua data PIN dan konfigurasi akan dihapus.',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive', 
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Sukses', 'Data berhasil direset. Silakan restart aplikasi.');
          } 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pengaturan</Text>
      </View>
      <View style={styles.content}>
        <TouchableOpacity style={styles.dangerButton} onPress={handleReset}>
          <Text style={styles.dangerButtonText}>Reset Aplikasi (Hapus Semua Data)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 20, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  title: { fontSize: 24, fontWeight: '800', color: '#1E293B' },
  content: { padding: 20 },
  dangerButton: { backgroundColor: '#FEF2F2', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#FECACA', alignItems: 'center' },
  dangerButtonText: { color: '#EF4444', fontWeight: 'bold' }
});

export default SettingsScreen;
