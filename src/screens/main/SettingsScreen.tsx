
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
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
    <View style={styles.screenRoot}>
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/f2/f7/55/f2f75536eef96c5e1b5c1b5ed2de655f.jpg',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <View style={styles.backgroundOverlay} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>⚙️</Text>
          </View>

          <Text style={styles.headerTag}>
            PERSONALISE YOUR EXPERIENCE
          </Text>

          <Text style={styles.heading}>Settings</Text>

          <Text style={styles.subtitle}>
            Manage your VitaLoop preferences
          </Text>
        </View>

        {/* Account Section */}
        <Text style={styles.sectionTitle}>ACCOUNT</Text>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => navigation.navigate('Profile')}
          activeOpacity={0.8}
        >
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>👤</Text>
          </View>

          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>My Profile</Text>

            <Text style={styles.optionDescription}>
              View and update your personal details
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        {/* App Information */}
        <Text style={styles.sectionTitle}>
          APP INFORMATION
        </Text>

        <View style={styles.optionCard}>
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>🔒</Text>
          </View>

          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>
              Privacy & Security
            </Text>

            <Text style={styles.optionDescription}>
              Your health records are stored securely in your account
            </Text>
          </View>
        </View>

        <View style={styles.optionCard}>
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>ℹ️</Text>
          </View>

          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>
              About VitaLoop
            </Text>

            <Text style={styles.optionDescription}>
              Personal Health & Wellness Tracker
            </Text>

            <Text style={styles.version}>
              Version 1.0.0
            </Text>
          </View>
        </View>

        {/* Session */}
        <Text style={styles.sectionTitle}>SESSION</Text>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutEmoji}>🚪</Text>

          <Text style={styles.logoutText}>Logout</Text>

          <Text style={styles.logoutArrow}>›</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerEmoji}>🌿</Text>

          <Text style={styles.footerText}>
            Take care of yourself with VitaLoop
          </Text>

          <Text style={styles.footerSubtext}>
            Your wellness journey starts with you.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#E5F4EC',
  },

  container: {
    flex: 1,
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(35, 95, 55, 0.18)',
  },

  content: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: 'rgba(20, 75, 59, 0.92)',
    paddingHorizontal: 23,
    paddingTop: 55,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  headerEmoji: {
    fontSize: 29,
  },

  headerTag: {
    color: '#BCE8D4',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.8,
    marginBottom: 9,
  },

  heading: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  subtitle: {
    color: '#D9F5EA',
    fontSize: 13,
    marginTop: 7,
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 11,
  },

  optionCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    padding: 16,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    elevation: 4,
    shadowColor: '#173D2D',
    shadowOpacity: 0.13,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },

  optionIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: 'rgba(226,243,234,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  optionEmoji: {
    fontSize: 23,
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
    color: '#71877B',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },

  version: {
    color: '#168C70',
    fontSize: 11,
    marginTop: 6,
    fontWeight: 'bold',
  },

  arrow: {
    color: '#168C70',
    fontSize: 28,
    marginLeft: 8,
  },

  logoutButton: {
    backgroundColor: 'rgba(252,232,232,0.90)',
    borderWidth: 1,
    borderColor: '#F1D6D4',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 17,
  },

  logoutEmoji: {
    fontSize: 20,
    marginRight: 12,
  },

  logoutText: {
    color: '#C43D3D',
    fontWeight: 'bold',
    fontSize: 15,
    flex: 1,
  },

  logoutArrow: {
    color: '#C43D3D',
    fontSize: 25,
  },

  footer: {
    alignItems: 'center',
    marginTop: 30,
    marginHorizontal: 20,
  },

  footerEmoji: {
    fontSize: 25,
  },

  footerText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 8,
  },

  footerSubtext: {
    color: '#E0F3E9',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 5,
  },
});
