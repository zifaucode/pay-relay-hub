import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import LogsScreen from '../screens/Logs/LogsScreen';
import WebhookScreen from '../screens/Webhook/WebhookScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';

const Tab = createBottomTabNavigator();

const CustomTabBar = ({ state, descriptors, navigation }: any) => {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const getIcon = () => {
          if (label === 'Dashboard') return require('../assets/images/icon_dashboard.webp');
          if (label === 'Logs') return require('../assets/images/icon_logs.webp');
          if (label === 'Webhook') return require('../assets/images/icon_webhooks.webp');
          if (label === 'Settings') return require('../assets/images/icon_settings.webp');
          return null;
        };

        const displayLabel = label === 'Settings' ? 'Setting' : (label === 'Webhook' ? 'Webhooks' : label);
        const iconSource = getIcon();

        return (
          <TouchableOpacity
            key={index}
            onPress={onPress}
            activeOpacity={0.7}
            style={[styles.tabItem, isFocused && styles.tabItemFocused]}
          >
            {iconSource && <Image source={iconSource} style={styles.tabIconImage} />}
            {/* The design only shows the label if it's active or for all? The design shows for all, but active is white inside cyan pill. */}
            <Text style={[styles.tabLabel, isFocused && styles.textFocused]}>{displayLabel}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const BottomTabs = () => {
  return (
    <Tab.Navigator tabBar={props => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Logs" component={LogsScreen} />
      <Tab.Screen name="Webhook" component={WebhookScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: { 
    flexDirection: 'row', 
    height: 70, 
    backgroundColor: '#FFFFFF', 
    borderTopWidth: 1, 
    borderTopColor: '#E2E8F0', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16 
  },
  tabItem: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10, 
    paddingHorizontal: 14, 
    borderRadius: 16,
    flex: 1
  },
  tabItemFocused: { 
    backgroundColor: '#F0FDFA', // Soft teal background instead of solid cyan so white image doesn't look like a box
  },
  tabIconImage: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
    marginBottom: 4
  },
  tabLabel: { 
    fontSize: 11, 
    color: '#64748B', 
    fontWeight: '700' 
  },
  textFocused: { 
    color: '#0D9488' 
  },
});

export default BottomTabs;
