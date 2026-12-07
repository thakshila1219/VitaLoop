
import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import DashboardScreen from '../screens/main/DashboardScreen';
import WaterScreen from '../screens/main/WaterScreen';
import ExerciseScreen from '../screens/main/ExerciseScreen';
import SleepScreen from '../screens/main/SleepScreen';
import MealScreen from '../screens/main/MealScreen';
import ProgressScreen from '../screens/main/ProgressScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import CalculatorScreen from '../screens/main/CalculatorScreen';
import SettingsScreen from '../screens/main/SettingsScreen';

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
      />

      <Tab.Screen
        name="Calculator"
        component={CalculatorScreen}
      />

      <Tab.Screen
        name="Meals"
        component={MealScreen}
      />

      <Tab.Screen
        name="Water"
        component={WaterScreen}
      />

      <Tab.Screen
        name="Sleep"
        component={SleepScreen}
      />

      <Tab.Screen
        name="Exercise"
        component={ExerciseScreen}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />

      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
      />
    </Tab.Navigator>
  );
}
