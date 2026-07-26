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
        <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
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
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoImage: {
    width: 150,
    height: 75,
    tintColor: '#4fbab3',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#4fbab3',
    marginTop: 8,
    letterSpacing: 2,
  }
});
