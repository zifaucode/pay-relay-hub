import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, StatusBar, Animated } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import PINSetupScreen from '../screens/Auth/PINSetupScreen';
import PINLoginScreen from '../screens/Auth/PINLoginScreen';
import BottomTabs from './BottomTabs';

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const isFirstInstall = await AsyncStorage.getItem('@is_first_install');
        const userPin = await AsyncStorage.getItem('@user_pin');

        setTimeout(() => {
          if (isFirstInstall === null) {
            setInitialRoute('Onboarding');
          } else if (userPin) {
            setInitialRoute('PINLogin');
          } else {
            setInitialRoute('PINSetup');
          }
        }, 2500); // 2.5 seconds splash delay
      } catch (error) {
        setTimeout(() => setInitialRoute('Onboarding'), 2500);
      }
    };

    checkStatus();
  }, []);

  if (initialRoute === null) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar backgroundColor="#E2E8F0" barStyle="dark-content" />
        {/* Dekorasi Ombak/Lingkaran */}
        <View style={styles.decorativeCircle1} />
        <View style={styles.decorativeCircle2} />
        <View style={styles.decorativeCircle3} />
        <View style={styles.decorativeCircle4} />

        <View style={styles.logoContainer}>
          <Image 
            source={require('../assets/images/logo_transparent.png')} 
            style={styles.logoImage} 
            resizeMode="contain"
          />
          <Text style={styles.logoText}>PAY RELAY HUB</Text>
        </View>
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName={initialRoute as any} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="PINSetup" component={PINSetupScreen} />
      <Stack.Screen name="PINLogin" component={PINLoginScreen} />
      <Stack.Screen name="MainApp" component={BottomTabs} />
    </Stack.Navigator>
  );
};

export default RootNavigator;

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden'
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: '#0D9488',
    opacity: 0.08,
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -150,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#0D9488',
    opacity: 0.08,
  },
  decorativeCircle3: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0D9488',
    opacity: 0.1,
  },
  decorativeCircle4: {
    position: 'absolute',
    bottom: '25%',
    right: '15%',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0D9488',
    opacity: 0.06,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoImage: {
    width: 150,
    height: 75,
    tintColor: '#0D9488',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0D9488',
    marginTop: 8,
    letterSpacing: 2,
  }
});
