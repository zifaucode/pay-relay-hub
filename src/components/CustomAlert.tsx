import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export type AlertButton = {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
};

let setAlertState: any = null;

export const CustomAlert = {
  alert: (title: string, message?: string, buttons?: AlertButton[]) => {
    if (setAlertState) {
      setAlertState({
        visible: true,
        title,
        message: message || '',
        buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }]
      });
    }
  }
};

export const CustomAlertProvider = ({ children }: any) => {
  const [state, setState] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [] as AlertButton[]
  });

  useEffect(() => {
    setAlertState = setState;
  }, []);

  const handlePress = (btn: AlertButton) => {
    setState(prev => ({ ...prev, visible: false }));
    if (btn.onPress) {
      setTimeout(() => btn.onPress!(), 150);
    }
  };

  return (
    <>
      {children}
      <Modal visible={state.visible} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.overlay}>
          <View style={styles.box}>
            <Text style={styles.title}>{state.title}</Text>
            {!!state.message && <Text style={styles.message}>{state.message}</Text>}
            
            <View style={styles.buttonContainer}>
              {state.buttons.map((btn, index) => {
                const isPrimary = btn.style !== 'cancel' && btn.style !== 'destructive';
                const isDestructive = btn.style === 'destructive';
                const isStacked = state.buttons.length > 2;

                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.8}
                    style={[
                      styles.button,
                      isPrimary && styles.primaryButton,
                      isDestructive && styles.destructiveButton,
                      !isPrimary && !isDestructive && styles.cancelButton,
                      isStacked ? styles.buttonStacked : (state.buttons.length === 2 && styles.buttonHalf)
                    ]}
                    onPress={() => handlePress(btn)}
                  >
                    <Text style={[
                      styles.buttonText,
                      isPrimary && styles.primaryText,
                      isDestructive && styles.destructiveText,
                      !isPrimary && !isDestructive && styles.cancelText
                    ]}>
                      {btn.text || 'OK'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  box: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24, width: '100%' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 12, textAlign: 'center', letterSpacing: -0.3 },
  message: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 28, lineHeight: 22 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 12, width: '100%' },
  button: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 8, minWidth: 100, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 14 },
  buttonStacked: { width: '100%' },
  buttonHalf: { flex: 1 },
  primaryButton: { backgroundColor: '#4fbab3' },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  destructiveButton: { backgroundColor: '#EF4444' },
  destructiveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  cancelButton: { backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#F1F5F9' },
  cancelText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
});
