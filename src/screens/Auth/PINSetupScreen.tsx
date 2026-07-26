import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

type RootStackParamList = {
  PINSetup: undefined;
  MainApp: undefined;
};

type PINSetupScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PINSetup'>;

type Props = {
  navigation: PINSetupScreenNavigationProp;
};

const PINSetupScreen: React.FC<Props> = ({ navigation }) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const PIN_LENGTH = 6;

  const handlePress = (num: string) => {
    if (!isConfirming) {
      if (pin.length < PIN_LENGTH) {
        const newPin = pin + num;
        setPin(newPin);
        if (newPin.length === PIN_LENGTH) {
          setTimeout(() => setIsConfirming(true), 300);
        }
      }
    } else {
      if (confirmPin.length < PIN_LENGTH) {
        const newConfirmPin = confirmPin + num;
        setConfirmPin(newConfirmPin);
        if (newConfirmPin.length === PIN_LENGTH) {
          setTimeout(() => handleComplete(newConfirmPin), 300);
        }
      }
    }
  };

  const handleDelete = () => {
    if (!isConfirming) {
      setPin(pin.slice(0, -1));
    } else {
      setConfirmPin(confirmPin.slice(0, -1));
    }
  };

  const handleComplete = async (finalConfirmPin: string) => {
    if (pin === finalConfirmPin) {
      try {
        await AsyncStorage.setItem('@user_pin', pin);
        await AsyncStorage.setItem('@is_first_install', 'false');
        navigation.replace('MainApp');
      } catch (e) {
        Alert.alert('Error', 'Gagal menyimpan PIN');
      }
    } else {
      Alert.alert('Gagal', 'PIN tidak cocok. Silakan coba lagi.');
      setPin('');
      setConfirmPin('');
      setIsConfirming(false);
    }
  };

  const renderDots = () => {
    const currentLength = isConfirming ? confirmPin.length : pin.length;
    const dots = [];
    for (let i = 0; i < PIN_LENGTH; i++) {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            currentLength > i && styles.dotFilled,
          ]}
        />
      );
    }
    return <View style={styles.dotsContainer}>{dots}</View>;
  };

  const renderNumpad = () => {
    const rows = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'DEL']
    ];

    return (
      <View style={styles.numpadContainer}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numpadRow}>
            {row.map((key, colIndex) => {
              if (key === '') {
                return <View key={colIndex} style={styles.numpadButton} />;
              }
              if (key === 'DEL') {
                return (
                  <TouchableOpacity
                    key={colIndex}
                    style={styles.numpadButton}
                    onPress={handleDelete}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.numpadText}>⌫</Text>
                  </TouchableOpacity>
                );
              }
              return (
                <TouchableOpacity
                  key={colIndex}
                  style={styles.numpadButton}
                  onPress={() => handlePress(key)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.numpadText}>{key}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isConfirming ? 'Konfirmasi PIN' : 'Buat Keamanan PIN'}
        </Text>
        <Text style={styles.subtitle}>
          {isConfirming
            ? 'Masukkan ulang 6-digit PIN Anda.'
            : 'PIN ini akan digunakan untuk mengamankan pengaturan Webhook Anda.'}
        </Text>
      </View>
      
      <View style={styles.dotsWrapper}>
        {renderDots()}
      </View>
      
      {renderNumpad()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  header: {
    paddingTop: 80,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    marginHorizontal: 8,
    backgroundColor: '#FFFFFF',
  },
  dotFilled: {
    backgroundColor: '#4fbab3',
    borderColor: '#4fbab3',
  },
  numpadContainer: {
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  numpadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  numpadButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  numpadText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#0F172A',
  },
});

export default PINSetupScreen;
