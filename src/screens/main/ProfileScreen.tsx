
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
        <ActivityIndicator size="large" color="#168C70" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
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
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <Text style={styles.label}>Full Name</Text>

        {editing ? (
          <TextInput
            style={styles.input}
            value={editName}
            onChangeText={setEditName}
            placeholder="Enter your name"
            placeholderTextColor="#999999"
          />
        ) : (
          <Text style={styles.infoText}>
            {name || 'Not available'}
          </Text>
        )}

        <Text style={styles.label}>Email Address</Text>

        <Text style={styles.infoText}>{email}</Text>

        {editing ? (
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setEditName(name);
                setEditing(false);
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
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
            <Text style={styles.buttonText}>Edit Profile</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account</Text>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2FAF7',
  },

  content: {
    paddingBottom: 30,
  },

  header: {
    backgroundColor: '#168C70',
    alignItems: 'center',
    paddingTop: 55,
    paddingBottom: 35,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#D9F5EA',
    marginTop: 7,
  },

  avatar: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },

  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#168C70',
  },

  profileName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 12,
  },

  profileEmail: {
    color: '#D9F5EA',
    marginTop: 5,
  },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    borderRadius: 18,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#203D35',
    marginBottom: 18,
  },

  label: {
    color: '#82928B',
    fontSize: 13,
    marginTop: 12,
  },

  infoText: {
    color: '#203D35',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 7,
  },

  input: {
    borderWidth: 1,
    borderColor: '#D5E7DF',
    borderRadius: 10,
    padding: 12,
    marginTop: 7,
    color: '#203D35',
    fontSize: 15,
  },

  button: {
    backgroundColor: '#168C70',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    flex: 1,
    marginTop: 22,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },

  cancelButton: {
    backgroundColor: '#E4F1EC',
  },

  cancelButtonText: {
    color: '#168C70',
    fontWeight: 'bold',
  },

  logoutButton: {
    backgroundColor: '#FCE8E8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },

  logoutButtonText: {
    color: '#D32F2F',
    fontWeight: 'bold',
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2FAF7',
  },

  loadingText: {
    marginTop: 12,
    color: '#168C70',
  },
});
