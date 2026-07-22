import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppPickerModal from '../../components/AppPickerModal';

const WebhookScreen = () => {
  const [packageNames, setPackageNames] = useState<string[]>([]);
  const [newPackage, setNewPackage] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [customHeaders, setCustomHeaders] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const savedPackageName = await AsyncStorage.getItem('@target_package');
      const savedWebhookUrl = await AsyncStorage.getItem('@webhook_url');
      const savedHeaders = await AsyncStorage.getItem('@custom_headers');

      if (savedPackageName) {
        try {
          const parsed = JSON.parse(savedPackageName);
          if (Array.isArray(parsed)) {
            setPackageNames(parsed);
          } else {
            setPackageNames([savedPackageName]);
          }
        } catch(e) {
          setPackageNames([savedPackageName]);
        }
      }
      if (savedWebhookUrl) setWebhookUrl(savedWebhookUrl);
      if (savedHeaders) setCustomHeaders(savedHeaders);
    } catch (e) {
      console.error('Failed to load webhook config');
    }
  };

  const handleAddPackage = () => {
    const pkg = newPackage.trim();
    if (pkg !== '') {
      if (!packageNames.includes(pkg)) {
        setPackageNames([...packageNames, pkg]);
      } else {
        Alert.alert('Info', 'Package tersebut sudah ada di dalam daftar.');
      }
      setNewPackage('');
    }
  };

  const handleRemovePackage = (pkgToRemove: string) => {
    setPackageNames(packageNames.filter(pkg => pkg !== pkgToRemove));
  };

  const handleSave = async () => {
    if (packageNames.length === 0 || !webhookUrl) {
      Alert.alert('Gagal', 'Minimal satu Target Package Name dan Webhook URL wajib diisi.');
      return;
    }

    try {
      await AsyncStorage.setItem('@target_package', JSON.stringify(packageNames));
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
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            {/* Dekorasi Ombak Melengkung */}
            <View style={styles.headerDecoration1} />
            <View style={styles.headerDecoration2} />
            <View style={styles.headerDecoration3} />
            
            <Text style={styles.title}>Webhook</Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.label}>Target Package Name *</Text>
            <View style={styles.addPackageRow}>
              <TextInput
                style={[styles.input, styles.inputPackage]}
                placeholder="Ketik manual & Enter, atau Pilih"
                placeholderTextColor="#94A3B8"
                value={newPackage}
                onChangeText={setNewPackage}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={handleAddPackage}
              />
              <TouchableOpacity style={styles.searchAppButton} onPress={() => setPickerVisible(true)} activeOpacity={0.8}>
                <Text style={styles.searchAppButtonText}>+ Pilih</Text>
              </TouchableOpacity>
            </View>
            {packageNames.length > 0 && (
              <View style={styles.chipContainer}>
                {packageNames.map((pkg, index) => (
                  <View key={index} style={styles.chip}>
                    <Text style={styles.chipText}>{pkg}</Text>
                    <TouchableOpacity onPress={() => handleRemovePackage(pkg)} style={styles.chipRemove} activeOpacity={0.6}>
                      <Text style={styles.chipRemoveText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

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

        <AppPickerModal 
          visible={pickerVisible}
          onClose={() => setPickerVisible(false)}
          onSelect={(pkg) => {
            if (!packageNames.includes(pkg)) {
              setPackageNames(prev => [...prev, pkg]);
            } else {
              Alert.alert('Info', 'Package tersebut sudah ada di dalam daftar.');
            }
          }}
        />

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
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    zIndex: 1,
  },
  subtitle: {
    fontSize: 14,
    color: '#F0FDF4',
    opacity: 0.9,
    lineHeight: 20,
  },
  formContainer: {
    padding: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 10,
    marginTop: 20,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#334155',
  },
  addPackageRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  inputPackage: {
    flex: 1,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    borderRightWidth: 0,
  },
  searchAppButton: {
    backgroundColor: '#0D9488',
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  searchAppButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 13,
    color: '#0D9488',
    fontWeight: '500',
    marginRight: 8,
  },
  chipRemove: {
    backgroundColor: '#99F6E4',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRemoveText: {
    color: '#0D9488',
    fontSize: 10,
    fontWeight: '800',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 8,
    marginLeft: 4,
    letterSpacing: 0.2,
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
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#0F766E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WebhookScreen;
