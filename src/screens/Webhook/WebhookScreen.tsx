import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, ImageBackground } from 'react-native';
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
          <ImageBackground 
            source={require('../../assets/images/header_bg.jpg')} 
            style={styles.header}
            imageStyle={styles.headerImage}
          >
            <Text style={styles.title}>Webhook</Text>
          </ImageBackground>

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
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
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
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#0F172A',
    textAlign: 'center',
  },
  formContainer: {
    padding: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    marginTop: 24,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 8,
    padding: 16,
    fontSize: 14,
    color: '#0F172A',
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
    backgroundColor: '#4fbab3',
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  searchAppButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
    marginRight: 8,
  },
  chipRemove: {
    backgroundColor: '#F1F5F9',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRemoveText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 8,
  },
  footer: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  saveButton: {
    backgroundColor: '#4fbab3',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default WebhookScreen;
