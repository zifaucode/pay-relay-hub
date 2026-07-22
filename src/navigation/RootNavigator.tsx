import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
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

        if (isFirstInstall === null) {
          setInitialRoute('Onboarding');
        } else if (userPin) {
          setInitialRoute('PINLogin');
        } else {
          setInitialRoute('PINSetup');
        }
      } catch (error) {
        setInitialRoute('Onboarding');
      }
    };

    checkStatus();
  }, []);

  if (initialRoute === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#0D9488" />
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
