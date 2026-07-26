import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CustomAlertProvider } from './src/components/CustomAlert';
import { initDB } from './src/utils/database';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { startBackgroundService, isServiceRunning } from './src/services/BackgroundService';

const App = () => {
  useEffect(() => {
    initDB();

    // Cek apakah service sebelumnya diaktifkan oleh user
    const checkAndStartService = async () => {
      const isEnabled = await AsyncStorage.getItem('@service_enabled');
      if (isEnabled === 'true' && !isServiceRunning()) {
        await startBackgroundService();
      }
    };
    checkAndStartService();
  }, []);

  return (
    <SafeAreaProvider>
      <CustomAlertProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </CustomAlertProvider>
    </SafeAreaProvider>
  );
};

export default App;
