
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Unable to logout.');
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerEmoji}>⚙️</Text>
        <Text style={styles.heading}>Settings</Text>
        <Text style={styles.subtitle}>
          Manage your VitaLoop preferences
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Account</Text>

      <TouchableOpacity
        style={styles.optionCard}
        onPress={() => navigation.navigate('Profile')}
      >
        <Text style={styles.optionEmoji}>👤</Text>
        <View style={styles.optionInfo}>
          <Text style={styles.optionTitle}>My Profile</Text>
          <Text style={styles.optionDescription}>
            View and update your personal details
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>App Information</Text>

      <View style={styles.optionCard}>
        <Text style={styles.optionEmoji}>🔒</Text>
        <View style={styles.optionInfo}>
          <Text style={styles.optionTitle}>Privacy & Security</Text>
          <Text style={styles.optionDescription}>
            Your health records are stored securely in your account
          </Text>
        </View>
      </View>

      <View style={styles.optionCard}>
        <Text style={styles.optionEmoji}>ℹ️</Text>
        <View style={styles.optionInfo}>
          <Text style={styles.optionTitle}>About VitaLoop</Text>
          <Text style={styles.optionDescription}>
            Personal Health & Wellness Tracker
          </Text>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutText}>🚪  Logout</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        Take care of yourself with VitaLoop 💚
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2FAF7',
    padding: 20,
  },
  header: {
    marginTop: 35,
    marginBottom: 30,
  },
  headerEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#203D35',
  },
  subtitle: {
    color: '#82928B',
    fontSize: 14,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203D35',
    marginBottom: 12,
    marginTop: 8,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#203D35',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  optionEmoji: {
    fontSize: 25,
    marginRight: 14,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    color: '#203D35',
    fontSize: 15,
    fontWeight: 'bold',
  },
  optionDescription: {
    color: '#82928B',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  version: {
    color: '#168C70',
    fontSize: 11,
    marginTop: 6,
    fontWeight: '600',
  },
  arrow: {
    color: '#168C70',
    fontSize: 27,
    marginLeft: 8,
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1D6D4',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#D9534F',
    fontWeight: 'bold',
    fontSize: 15,
  },
  footer: {
    color: '#82928B',
    textAlign: 'center',
    fontSize: 12,
    marginTop: 25,
  },
});
