import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CustomAlertProvider } from './src/components/CustomAlert';

const App = () => {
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
