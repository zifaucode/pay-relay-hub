import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ImageBackground,
  Switch,
  ActivityIndicator,
  Modal
} from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppPickerModal from '../../components/AppPickerModal';
import { DEFAULT_PAYLOAD_TEMPLATE, buildDynamicPayload } from '../../utils/payloadBuilder';
import WebSocketService from '../../services/WebSocketService';

const HTTP_METHODS = ['POST', 'PUT', 'PATCH'];

const WebhookScreen = () => {
  const [packageNames, setPackageNames] = useState<string[]>([]);
  const [newPackage, setNewPackage] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [httpMethod, setHttpMethod] = useState('POST');
  const [customHeaders, setCustomHeaders] = useState('');
  const [payloadTemplate, setPayloadTemplate] = useState(DEFAULT_PAYLOAD_TEMPLATE);

  // WebSocket State
  const [enableWebsocket, setEnableWebsocket] = useState(false);
  const [websocketUrl, setWebsocketUrl] = useState('');
  const [wsTesting, setWsTesting] = useState(false);

  // UI Modals & Test State
  const [pickerVisible, setPickerVisible] = useState(false);
  const [testModalVisible, setTestModalVisible] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const savedPackageName = await AsyncStorage.getItem('@target_package');
      const savedWebhookUrl = await AsyncStorage.getItem('@webhook_url');
      const savedHttpMethod = await AsyncStorage.getItem('@http_method');
      const savedHeaders = await AsyncStorage.getItem('@custom_headers');
      const savedTemplate = await AsyncStorage.getItem('@payload_template');
      const savedWsUrl = await AsyncStorage.getItem('@websocket_url');
      const savedWsEnable = await AsyncStorage.getItem('@enable_websocket');

      if (savedPackageName) {
        try {
          const parsed = JSON.parse(savedPackageName);
          if (Array.isArray(parsed)) {
            setPackageNames(parsed);
          } else {
            setPackageNames([savedPackageName]);
          }
        } catch (e) {
          setPackageNames([savedPackageName]);
        }
      }
      if (savedWebhookUrl) setWebhookUrl(savedWebhookUrl);
      if (savedHttpMethod) setHttpMethod(savedHttpMethod);
      if (savedHeaders) setCustomHeaders(savedHeaders);
      if (savedTemplate) setPayloadTemplate(savedTemplate);
      if (savedWsUrl) setWebsocketUrl(savedWsUrl);
      if (savedWsEnable === 'true') setEnableWebsocket(true);
    } catch (e) {
      console.error('Failed to load webhook config', e);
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
    setPackageNames(packageNames.filter((pkg) => pkg !== pkgToRemove));
  };

  const insertTag = (tag: string) => {
    setPayloadTemplate((prev) => {
      return prev + tag;
    });
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(payloadTemplate);
      setPayloadTemplate(JSON.stringify(parsed, null, 2));
      Alert.alert('Sukses', 'JSON template berhasil dirapikan.');
    } catch (e: any) {
      Alert.alert('Error Format', 'Template bukan format JSON yang valid:\n' + e.message);
    }
  };

  const handleResetTemplate = () => {
    setPayloadTemplate(DEFAULT_PAYLOAD_TEMPLATE);
  };

  const handleTestWsConnection = async () => {
    if (!websocketUrl.trim()) {
      Alert.alert('Peringatan', 'Masukkan WebSocket URL terlebih dahulu.');
      return;
    }
    setWsTesting(true);
    try {
      const connected = await WebSocketService.connect(websocketUrl.trim());
      if (connected) {
        Alert.alert('Berhasil', 'Koneksi ke WebSocket Server BERHASIL tersambung!');
      } else {
        Alert.alert('Gagal', 'Tidak dapat terhubung ke WebSocket Server. Periksa URL atau status server.');
      }
    } catch (e: any) {
      Alert.alert('Error', 'Gagal tes WebSocket: ' + (e?.message || e));
    } finally {
      setWsTesting(false);
    }
  };

  const handleRunTestRelay = async () => {
    if (!webhookUrl.trim() && (!enableWebsocket || !websocketUrl.trim())) {
      Alert.alert('Peringatan', 'Harap isi Webhook URL atau WebSocket URL sebelum melakukan tes.');
      return;
    }

    setTestLoading(true);
    setTestModalVisible(true);
    setTestResult(null);

    const dummyNotification = {
      app: packageNames[0] || 'com.bank.dummy',
      title: 'Transfer Masuk Rp 150.000',
      text: 'Dana sebesar Rp 150.000 dari Sdr. Budi telah masuk ke rekening Anda.',
      time: new Date().toISOString()
    };

    const compiledPayload = buildDynamicPayload(payloadTemplate, dummyNotification);
    const resultObj: any = {
      sentPayload: compiledPayload,
      httpStatus: null,
      httpResponseBody: null,
      httpError: null,
      wsSuccess: null,
      wsError: null,
      timestamp: new Date().toLocaleTimeString()
    };

    // 1. Test HTTP Webhook
    if (webhookUrl.trim()) {
      try {
        let headersObj: Record<string, string> = {};
        if (customHeaders.trim()) {
          try {
            headersObj = JSON.parse(customHeaders);
          } catch (e) {}
        }

        const startT = Date.now();
        const response = await fetch(webhookUrl.trim(), {
          method: httpMethod,
          headers: {
            'Content-Type': 'application/json',
            ...headersObj
          },
          body: JSON.stringify(compiledPayload)
        });
        const duration = Date.now() - startT;
        const respText = await response.text();

        resultObj.httpStatus = `${response.status} ${response.statusText || ''} (${duration}ms)`;
        resultObj.httpResponseBody = respText.substring(0, 300);
      } catch (err: any) {
        resultObj.httpError = err?.message || String(err);
      }
    }

    // 2. Test WebSocket
    if (enableWebsocket && websocketUrl.trim()) {
      try {
        const wsRes = await WebSocketService.send(compiledPayload);
        resultObj.wsSuccess = wsRes.success;
        if (!wsRes.success) {
          resultObj.wsError = wsRes.error;
        }
      } catch (err: any) {
        resultObj.wsError = err?.message || String(err);
      }
    }

    setTestResult(resultObj);
    setTestLoading(false);
  };

  const handleSave = async () => {
    if (packageNames.length === 0) {
      Alert.alert('Gagal', 'Minimal satu Target Package Name wajib dipilih/diisi.');
      return;
    }

    if (!webhookUrl.trim() && !websocketUrl.trim()) {
      Alert.alert('Gagal', 'Isi minimal salah satu: Webhook URL atau WebSocket URL.');
      return;
    }

    // Validate headers JSON if provided
    if (customHeaders.trim()) {
      try {
        JSON.parse(customHeaders);
      } catch (e) {
        Alert.alert('Error', 'Format Custom Headers bukan JSON yang valid.');
        return;
      }
    }

    // Validate template JSON if provided
    if (payloadTemplate.trim()) {
      try {
        buildDynamicPayload(payloadTemplate, { app: 'test', title: 'test', text: 'test' });
      } catch (e) {
        Alert.alert('Error', 'Template Payload mengandung sintaks JSON yang tidak valid.');
        return;
      }
    }

    try {
      await AsyncStorage.setItem('@target_package', JSON.stringify(packageNames));
      await AsyncStorage.setItem('@webhook_url', webhookUrl.trim());
      await AsyncStorage.setItem('@http_method', httpMethod);
      await AsyncStorage.setItem('@custom_headers', customHeaders.trim());
      await AsyncStorage.setItem('@payload_template', payloadTemplate);
      await AsyncStorage.setItem('@websocket_url', websocketUrl.trim());
      await AsyncStorage.setItem('@enable_websocket', enableWebsocket ? 'true' : 'false');

      if (enableWebsocket && websocketUrl.trim()) {
        WebSocketService.connect(websocketUrl.trim());
      } else {
        WebSocketService.disconnect();
      }

      Alert.alert('Berhasil', 'Konfigurasi Webhook & WebSocket berhasil disimpan.');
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
            <Text style={styles.title}>Konfigurasi Relay</Text>
          </ImageBackground>

          <View style={styles.formContainer}>
            {/* SEKSI 1: TARGET APPS */}
            <Text style={styles.sectionHeader}>1. Target Aplikasi</Text>
            <Text style={styles.label}>Target Package Name *</Text>
            <View style={styles.addPackageRow}>
              <TextInput
                style={[styles.input, styles.inputPackage]}
                placeholder="Ketik nama package & Enter"
                placeholderTextColor="#94A3B8"
                value={newPackage}
                onChangeText={setNewPackage}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={handleAddPackage}
              />
              <TouchableOpacity
                style={styles.searchAppButton}
                onPress={() => setPickerVisible(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.searchAppButtonText}>+ Pilih App</Text>
              </TouchableOpacity>
            </View>
            {packageNames.length > 0 && (
              <View style={styles.chipContainer}>
                {packageNames.map((pkg, index) => (
                  <View key={index} style={styles.chip}>
                    <Text style={styles.chipText}>{pkg}</Text>
                    <TouchableOpacity
                      onPress={() => handleRemovePackage(pkg)}
                      style={styles.chipRemove}
                      activeOpacity={0.6}
                    >
                      <Text style={styles.chipRemoveText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* SEKSI 2: HTTP WEBHOOK */}
            <Text style={[styles.sectionHeader, { marginTop: 32 }]}>2. HTTP Webhook (POST / Dinamis)</Text>

            <Text style={styles.label}>HTTP Method</Text>
            <View style={styles.methodRow}>
              {HTTP_METHODS.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.methodBtn, httpMethod === m && styles.methodBtnActive]}
                  onPress={() => setHttpMethod(m)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.methodBtnText, httpMethod === m && styles.methodBtnTextActive]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Webhook URL Endpoint</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: https://api.domain-anda.com/status-update"
              placeholderTextColor="#94A3B8"
              value={webhookUrl}
              onChangeText={setWebhookUrl}
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Custom Headers (Opsional)</Text>
            <TextInput
              style={[styles.input, styles.textAreaSmall]}
              placeholder='{"Authorization": "Bearer token123", "X-Api-Key": "key123"}'
              placeholderTextColor="#94A3B8"
              value={customHeaders}
              onChangeText={setCustomHeaders}
              multiline
              numberOfLines={3}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* SEKSI 3: WEBSOCKET REAL-TIME */}
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionHeader, { marginTop: 0 }]}>3. WebSocket (Real-Time Relay)</Text>
              <Switch
                value={enableWebsocket}
                onValueChange={setEnableWebsocket}
                trackColor={{ false: '#E2E8F0', true: '#4fbab3' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {enableWebsocket && (
              <View style={styles.wsBox}>
                <Text style={styles.label}>WebSocket Server URL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: wss://ws.domain-anda.com/relay"
                  placeholderTextColor="#94A3B8"
                  value={websocketUrl}
                  onChangeText={setWebsocketUrl}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.wsTestBtn}
                  onPress={handleTestWsConnection}
                  disabled={wsTesting}
                  activeOpacity={0.8}
                >
                  {wsTesting ? (
                    <ActivityIndicator color="#4fbab3" size="small" />
                  ) : (
                    <Text style={styles.wsTestBtnText}>⚡ Tes Koneksi WebSocket</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* SEKSI 4: DYNAMIC PAYLOAD BUILDER */}
            <Text style={[styles.sectionHeader, { marginTop: 32 }]}>4. Format Payload (Dinamis / JSON)</Text>
            <Text style={styles.helperText}>
              Sesuaikan struktur JSON data yang akan dikirim ke server/web. Gunakan placeholder di bawah untuk menyisipkan data notifikasi secara dinamis.
            </Text>

            {/* Quick Tag Placeholders */}
            <View style={styles.tagsContainer}>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('"{{package}}"')}>
                <Text style={styles.tagBtnText}>+ package</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('"{{title}}"')}>
                <Text style={styles.tagBtnText}>+ title</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('"{{body}}"')}>
                <Text style={styles.tagBtnText}>+ body</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('{{amount}}')}>
                <Text style={styles.tagBtnText}>+ amount (angka)</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('"{{timestamp}}"')}>
                <Text style={styles.tagBtnText}>+ timestamp</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('"{{status}}"')}>
                <Text style={styles.tagBtnText}>+ status</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.tagBtn} onPress={() => insertTag('"{{raw}}"')}>
                <Text style={styles.tagBtnText}>+ raw (objek)</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.input, styles.textAreaCode]}
              value={payloadTemplate}
              onChangeText={setPayloadTemplate}
              multiline
              numberOfLines={8}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.templateActions}>
              <TouchableOpacity style={styles.actionBtnSmall} onPress={handleFormatJson}>
                <Text style={styles.actionBtnSmallText}>✨ Rapikan JSON</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtnSmall} onPress={handleResetTemplate}>
                <Text style={styles.actionBtnSmallText}>↺ Reset Bawaan</Text>
              </TouchableOpacity>
            </View>

            {/* TEST RELAY BUTTON */}
            <TouchableOpacity style={styles.testRelayBtn} onPress={handleRunTestRelay} activeOpacity={0.8}>
              <Text style={styles.testRelayBtnText}>🧪 Uji Coba Pengiriman (Test Relay)</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <AppPickerModal
          visible={pickerVisible}
          onClose={() => setPickerVisible(false)}
          onSelect={(pkg) => {
            if (!packageNames.includes(pkg)) {
              setPackageNames((prev) => [...prev, pkg]);
            } else {
              Alert.alert('Info', 'Package tersebut sudah ada di dalam daftar.');
            }
          }}
        />

        {/* MODAL TEST RESULT */}
        <Modal visible={testModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Hasil Uji Coba Relay</Text>
              {testLoading ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator size="large" color="#4fbab3" />
                  <Text style={styles.modalLoadingText}>Sedang mengirim payload...</Text>
                </View>
              ) : (
                <ScrollView style={{ maxHeight: 380 }}>
                  <Text style={styles.modalLabel}>Payload yang Dikirim (Hasil Compile):</Text>
                  <Text style={styles.codePreview}>
                    {JSON.stringify(testResult?.sentPayload, null, 2)}
                  </Text>

                  {webhookUrl.trim() && (
                    <>
                      <Text style={styles.modalLabel}>Status Webhook HTTP:</Text>
                      {testResult?.httpStatus ? (
                        <View style={styles.successBox}>
                          <Text style={styles.successBoxText}>Status: {testResult.httpStatus}</Text>
                          {testResult.httpResponseBody && (
                            <Text style={styles.respText}>Response: {testResult.httpResponseBody}</Text>
                          )}
                        </View>
                      ) : (
                        <View style={styles.errorBox}>
                          <Text style={styles.errorBoxText}>
                            Error: {testResult?.httpError || 'Gagal terhubung ke URL Webhook'}
                          </Text>
                        </View>
                      )}
                    </>
                  )}

                  {enableWebsocket && websocketUrl.trim() && (
                    <>
                      <Text style={styles.modalLabel}>Status WebSocket:</Text>
                      {testResult?.wsSuccess ? (
                        <View style={styles.successBox}>
                          <Text style={styles.successBoxText}>✓ Berhasil dikirim ke WebSocket</Text>
                        </View>
                      ) : (
                        <View style={styles.errorBox}>
                          <Text style={styles.errorBoxText}>
                            WS Error: {testResult?.wsError || 'Gagal mengirim ke WebSocket'}
                          </Text>
                        </View>
                      )}
                    </>
                  )}
                </ScrollView>
              )}

              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setTestModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCloseBtnText}>Tutup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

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
    paddingBottom: 30,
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
  sectionHeader: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
    marginTop: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 8,
    padding: 14,
    fontSize: 14,
    color: '#0F172A',
  },
  methodRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  methodBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
    backgroundColor: '#F8FAFC',
  },
  methodBtnActive: {
    backgroundColor: '#4fbab3',
    borderColor: '#4fbab3',
  },
  methodBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  methodBtnTextActive: {
    color: '#FFFFFF',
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
    fontSize: 13,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '500',
    marginRight: 6,
  },
  chipRemove: {
    backgroundColor: '#F1F5F9',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRemoveText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
  },
  textAreaSmall: {
    height: 70,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
  },
  textAreaCode: {
    height: 160,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 18,
  },
  wsBox: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
  },
  wsTestBtn: {
    marginTop: 10,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#4fbab3',
    borderRadius: 6,
    alignItems: 'center',
  },
  wsTestBtnText: {
    color: '#4fbab3',
    fontSize: 13,
    fontWeight: '700',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    marginTop: 6,
  },
  tagBtn: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  tagBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  templateActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  actionBtnSmall: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginLeft: 8,
  },
  actionBtnSmallText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  testRelayBtn: {
    marginTop: 24,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#86EFAC',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  testRelayBtnText: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
    lineHeight: 18,
  },
  footer: {
    padding: 20,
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

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 16,
  },
  modalLoading: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  modalLoadingText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 12,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  codePreview: {
    backgroundColor: '#0F172A',
    color: '#38BDF8',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    padding: 12,
    borderRadius: 6,
    lineHeight: 16,
  },
  successBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#86EFAC',
    padding: 10,
    borderRadius: 6,
  },
  successBoxText: {
    color: '#166534',
    fontSize: 13,
    fontWeight: '700',
  },
  respText: {
    color: '#334155',
    fontSize: 11,
    marginTop: 4,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 10,
    borderRadius: 6,
  },
  errorBoxText: {
    color: '#991B1B',
    fontSize: 12,
    fontWeight: '600',
  },
  modalCloseBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  modalCloseBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default WebhookScreen;
