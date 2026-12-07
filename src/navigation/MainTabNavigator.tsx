
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import DashboardScreen from '../screens/main/DashboardScreen';
import WaterScreen from '../screens/main/WaterScreen';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#168C70',
        tabBarInactiveTintColor: '#888888',
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
        }}
      />

      <Tab.Screen
        name="Water"
        component={WaterScreen}
        options={{
          title: 'Water',
          tabBarLabel: 'Water',
        }}
      />
    </Tab.Navigator>
  );
}
