import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { CustomAlert as Alert } from '../../components/CustomAlert';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

type RootStackParamList = {
  PINLogin: undefined;
  MainApp: undefined;
};

type PINLoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PINLogin'>;

type Props = {
  navigation: PINLoginScreenNavigationProp;
};

const PINLoginScreen: React.FC<Props> = ({ navigation }) => {
  const [pin, setPin] = useState('');
  const PIN_LENGTH = 6;

  const handlePress = (num: string) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === PIN_LENGTH) {
        setTimeout(() => handleComplete(newPin), 200);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
  };

  const handleComplete = async (enteredPin: string) => {
    try {
      const storedPin = await AsyncStorage.getItem('@user_pin');
      if (storedPin === enteredPin) {
        navigation.replace('MainApp');
      } else {
        Alert.alert('Gagal', 'PIN salah. Silakan coba lagi.');
        setPin('');
      }
    } catch (e) {
      Alert.alert('Error', 'Gagal memvalidasi PIN');
    }
  };

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < PIN_LENGTH; i++) {
      dots.push(
        <View
          key={i}
          style={[
            styles.dot,
            pin.length > i && styles.dotFilled,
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
                return <View key={colIndex} style={styles.numpadButtonEmpty} />;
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
        <Text style={styles.title}>Masukkan PIN</Text>
        <Text style={styles.subtitle}>
          Silakan masukkan 6-digit PIN untuk mengakses aplikasi.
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
  numpadButtonEmpty: {
    width: 72,
    height: 72,
  },
  numpadText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#0F172A',
  },
});

export default PINLoginScreen;
