const fs = require('fs');
const path = require('path');

const files = {
  'App.tsx': `import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
`,
  'src/navigation/RootNavigator.tsx': `import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import PINSetupScreen from '../screens/Auth/PINSetupScreen';
import PINLoginScreen from '../screens/Auth/PINLoginScreen';
import BottomTabs from './BottomTabs';

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Onboarding" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="PINSetup" component={PINSetupScreen} />
      <Stack.Screen name="PINLogin" component={PINLoginScreen} />
      <Stack.Screen name="MainApp" component={BottomTabs} />
    </Stack.Navigator>
  );
};

export default RootNavigator;
`,
  'src/navigation/BottomTabs.tsx': `import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import LogsScreen from '../screens/Logs/LogsScreen';
import WebhookScreen from '../screens/Webhook/WebhookScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Logs" component={LogsScreen} />
      <Tab.Screen name="Webhook" component={WebhookScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

export default BottomTabs;
`,
};

const screens = [
  'src/screens/Onboarding/OnboardingScreen.tsx',
  'src/screens/Auth/PINSetupScreen.tsx',
  'src/screens/Auth/PINLoginScreen.tsx',
  'src/screens/Dashboard/DashboardScreen.tsx',
  'src/screens/Logs/LogsScreen.tsx',
  'src/screens/Webhook/WebhookScreen.tsx',
  'src/screens/Settings/SettingsScreen.tsx'
];

screens.forEach(screenPath => {
  const compName = path.basename(screenPath, '.tsx');
  files[screenPath] = `import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ${compName} = () => {
  return (
    <View style={styles.container}>
      <Text>${compName}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});

export default ${compName};
`;
});

for (const [filePath, content] of Object.entries(files)) {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}
console.log('Navigation files created successfully!');
