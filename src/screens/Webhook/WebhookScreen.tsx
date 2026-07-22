import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WebhookScreen = () => {
  const [packageName, setPackageName] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [customHeaders, setCustomHeaders] = useState('');

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const savedPackageName = await AsyncStorage.getItem('@target_package');
      const savedWebhookUrl = await AsyncStorage.getItem('@webhook_url');
      const savedHeaders = await AsyncStorage.getItem('@custom_headers');

      if (savedPackageName) setPackageName(savedPackageName);
      if (savedWebhookUrl) setWebhookUrl(savedWebhookUrl);
      if (savedHeaders) setCustomHeaders(savedHeaders);
    } catch (e) {
      console.error('Failed to load webhook config');
    }
  };

  const handleSave = async () => {
    if (!packageName || !webhookUrl) {
      Alert.alert('Gagal', 'Package Name dan Webhook URL wajib diisi.');
      return;
    }

    try {
      await AsyncStorage.setItem('@target_package', packageName);
      await AsyncStorage.setItem('@webhook_url', webhookUrl);
      await AsyncStorage.setItem('@custom_headers', customHeaders);
      
      Alert.alert('Berhasil', 'Konfigurasi Webhook berhasil disimpan.');
    } catch (e) {
      Alert.alert('Error', 'Gagal menyimpan konfigurasi.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Konfigurasi Webhook</Text>
            <Text style={styles.subtitle}>Atur ke mana data notifikasi akan diteruskan.</Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.label}>Target Package Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: com.whatsapp"
              placeholderTextColor="#94A3B8"
              value={packageName}
              onChangeText={setPackageName}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={styles.helperText}>Package name dari aplikasi sumber notifikasi (cth: e-wallet, PPOB).</Text>

            <Text style={styles.label}>Webhook URL *</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: https://api.anda.com/webhook"
              placeholderTextColor="#94A3B8"
              value={webhookUrl}
              onChangeText={setWebhookUrl}
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Custom Headers (Opsional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder='{"Authorization": "Bearer token123"}'
              placeholderTextColor="#94A3B8"
              value={customHeaders}
              onChangeText={setCustomHeaders}
              multiline
              numberOfLines={4}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={styles.helperText}>Format JSON yang valid.</Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
            <Text style={styles.saveButtonText}>Simpan Konfigurasi</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  header: {
    padding: 24,
    backgroundColor: '#0D9488',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#F0FDF4',
    opacity: 0.9,
  },
  formContainer: {
    padding: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0F172A',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  footer: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  saveButton: {
    backgroundColor: '#0D9488',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WebhookScreen;
