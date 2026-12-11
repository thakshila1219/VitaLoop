
import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import DashboardScreen from '../screens/main/DashboardScreen';
import WaterScreen from '../screens/main/WaterScreen';
import ExerciseScreen from '../screens/main/ExerciseScreen';
import SleepScreen from '../screens/main/SleepScreen';
import MealScreen from '../screens/main/MealScreen';
import ProgressScreen from '../screens/main/ProgressScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import CalculatorScreen from '../screens/main/CalculatorScreen';
import SettingsScreen from '../screens/main/SettingsScreen';
import MoodTrackerScreen from '../screens/main/MoodTrackerScreen';
import AchievementsScreen from '../screens/main/AchievementsScreen';
import FutureSelfScreen from '../screens/main/FutureSelfScreen';

const Tab = createBottomTabNavigator();

const tabIcons: Record<
  string,
  {
    active: keyof typeof Ionicons.glyphMap;
    inactive: keyof typeof Ionicons.glyphMap;
  }
> = {
  Home: {
    active: 'grid',
    inactive: 'grid-outline',
  },
  Calculator: {
    active: 'calculator',
    inactive: 'calculator-outline',
  },
  Meals: {
    active: 'restaurant',
    inactive: 'restaurant-outline',
  },
  Water: {
    active: 'water',
    inactive: 'water-outline',
  },
  Sleep: {
    active: 'moon',
    inactive: 'moon-outline',
  },
  Exercise: {
    active: 'barbell',
    inactive: 'barbell-outline',
  },
  Mood: {
    active: 'happy',
    inactive: 'happy-outline',
  },
  Achievements: {
    active: 'trophy',
    inactive: 'trophy-outline',
  },
  FutureSelf: {
    active: 'sparkles',
    inactive: 'sparkles-outline',
  },
  Profile: {
    active: 'person',
    inactive: 'person-outline',
  },
  Progress: {
    active: 'analytics',
    inactive: 'analytics-outline',
  },
  Settings: {
    active: 'options',
    inactive: 'options-outline',
  },
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarShowLabel: true,

        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#B2C9BF',

        tabBarStyle: {
          backgroundColor: '#144B3B',
          height: 65,
          paddingTop: 6,
          paddingBottom: 5,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000000',
          shadowOpacity: 0.15,
          shadowRadius: 8,
          shadowOffset: {
            width: 0,
            height: -3,
          },
        },

        tabBarItemStyle: {
          marginHorizontal: 2,
          marginVertical: 3,
          borderRadius: 10,
        },

        tabBarLabelStyle: {
          fontSize: 9,
          fontWeight: '600',
          marginTop: 2,
        },

        tabBarIcon: ({ focused, color }) => {
          const icons = tabIcons[route.name];

          return (
            <Ionicons
              name={focused ? icons.active : icons.inactive}
              size={22}
              color={color}
            />
          );
        },

        tabBarActiveBackgroundColor: '#168C70',
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Calculator" component={CalculatorScreen} />
      <Tab.Screen name="Meals" component={MealScreen} />
      <Tab.Screen name="Water" component={WaterScreen} />
      <Tab.Screen name="Sleep" component={SleepScreen} />
      <Tab.Screen name="Exercise" component={ExerciseScreen} />
      <Tab.Screen name="Mood" component={MoodTrackerScreen} />
      <Tab.Screen name="Achievements" component={AchievementsScreen} />
      <Tab.Screen name="FutureSelf" component={FutureSelfScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
