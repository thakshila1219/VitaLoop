
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image,
} from 'react-native';

import { doc, getDoc, setDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';

import { useAuth } from '../../context/AuthContext';
import { auth, db } from '../../services/firebase';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [editName, setEditName] = useState('');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [user?.uid]);

  const loadProfile = async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);

      const userRef = doc(db, 'users', user.uid);
      const userSnapshot = await getDoc(userRef);

      if (userSnapshot.exists()) {
        const userData = userSnapshot.data();
        setName(userData.name || '');
        setEditName(userData.name || '');
      }

      setEmail(user.email || '');
    } catch (error) {
      console.error('Profile loading error:', error);
      Alert.alert('Error', 'Unable to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user?.uid || !editName.trim()) {
      Alert.alert('Validation', 'Please enter your name.');
      return;
    }

    try {
      setSaving(true);

      const userRef = doc(db, 'users', user.uid);

      await setDoc(
        userRef,
        {
          uid: user.uid,
          name: editName.trim(),
          email: user.email,
        },
        { merge: true },
      );

      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: editName.trim(),
        });
      }

      setName(editName.trim());
      setEditing(false);

      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Profile update error:', error);
      Alert.alert('Error', 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Logout failed.');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <Image
          source={{
            uri: 'https://i.pinimg.com/736x/67/60/a3/6760a342340208db8cb29aaa4567e945.jpg',
          }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <View style={styles.loadingOverlay} />

        <ActivityIndicator size="large" color="#168C70" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screenRoot}>
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/67/60/a3/6760a342340208db8cb29aaa4567e945.jpg',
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
        {/* Profile Header */}
        <View style={styles.header}>
          <Text style={styles.headerTag}>YOUR PERSONAL SPACE</Text>

          <Text style={styles.headerTitle}>My Profile</Text>

          <Text style={styles.headerSubtitle}>
            Manage your personal information
          </Text>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {name ? name.charAt(0).toUpperCase() : 'U'}
            </Text>
          </View>

          <Text style={styles.profileName}>
            {name || 'User'}
          </Text>

          <Text style={styles.profileEmail}>{email}</Text>

          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>
              🌿 VITALOOP MEMBER
            </Text>
          </View>
        </View>

        {/* Personal Information Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionEmoji}>👤</Text>

            <View>
              <Text style={styles.sectionTitle}>
                Personal Information
              </Text>

              <Text style={styles.sectionSubtitle}>
                Your account details
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Full Name</Text>

          {editing ? (
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor="#82928B"
            />
          ) : (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                {name || 'Not available'}
              </Text>
            </View>
          )}

          <Text style={styles.label}>Email Address</Text>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>{email}</Text>
          </View>

          {editing ? (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setEditName(name);
                  setEditing(false);
                }}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.button}
                onPress={handleUpdateProfile}
                disabled={saving}
              >
                <Text style={styles.buttonText}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.button}
              onPress={() => setEditing(true)}
            >
              <Text style={styles.buttonText}>
                ✏️  Edit Profile
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Account Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionEmoji}>⚙️</Text>

            <View>
              <Text style={styles.sectionTitle}>Account</Text>

              <Text style={styles.sectionSubtitle}>
                Manage your account session
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>
              ↪  Logout
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>
          Take care of yourself. You deserve it. 💚
        </Text>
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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  headerTag: {
    color: '#BCE8D4',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 10,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#E0F3E9',
    fontSize: 13,
    marginTop: 7,
  },

  avatar: {
    width: 105,
    height: 105,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    elevation: 5,
  },

  avatarText: {
    fontSize: 43,
    fontWeight: 'bold',
    color: '#168C70',
  },

  profileName: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 13,
  },

  profileEmail: {
    color: '#D9F5EA',
    fontSize: 13,
    marginTop: 5,
  },

  memberBadge: {
    backgroundColor: 'rgba(220, 247, 231, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 15,
  },

  memberBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 17,
    marginTop: 20,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    elevation: 4,
    shadowColor: '#173D2D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.13,
    shadowRadius: 7,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionEmoji: {
    fontSize: 25,
    marginRight: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203D35',
  },

  sectionSubtitle: {
    color: '#71877B',
    fontSize: 12,
    marginTop: 3,
  },

  label: {
    color: '#71877B',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 13,
  },

  infoBox: {
    backgroundColor: 'rgba(226,243,234,0.75)',
    padding: 13,
    borderRadius: 11,
    marginTop: 7,
    borderWidth: 1,
    borderColor: 'rgba(200,225,210,0.65)',
  },

  infoText: {
    color: '#203D35',
    fontSize: 15,
    fontWeight: '600',
  },

  input: {
    backgroundColor: 'rgba(226,243,234,0.75)',
    borderWidth: 1,
    borderColor: '#BBDCCB',
    borderRadius: 11,
    padding: 13,
    marginTop: 7,
    color: '#203D35',
    fontSize: 15,
  },

  button: {
    backgroundColor: '#168C70',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
    marginTop: 22,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },

  cancelButton: {
    backgroundColor: '#DCEDE4',
    borderWidth: 1,
    borderColor: '#BBDCCB',
  },

  cancelButtonText: {
    color: '#168C70',
    fontWeight: 'bold',
  },

  logoutButton: {
    backgroundColor: 'rgba(252,232,232,0.9)',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3D0D0',
  },

  logoutButtonText: {
    color: '#C43D3D',
    fontWeight: 'bold',
    fontSize: 15,
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5F4EC',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(35,95,55,0.18)',
  },

  loadingText: {
    marginTop: 12,
    color: '#168C70',
    fontWeight: '600',
  },

  footerText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 25,
    marginHorizontal: 20,
  },
});
