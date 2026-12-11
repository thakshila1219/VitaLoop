
import React, { useEffect, useState } from 'react';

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
import { useAuth } from '../../hooks/useAuth';

import {
  ReminderType,
  ReminderSettings,
  ReminderTimes,
  defaultReminderSettings,
  defaultReminderTimes,
  requestNotificationPermission,
  getReminderSettings,
  getReminderTimes,
  saveReminderSettings,
  scheduleReminder,
  cancelAllReminders,
} from '../../services/reminderService';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const { logout } = useAuth();

  const [reminderSettings, setReminderSettings] =
    useState<ReminderSettings>(defaultReminderSettings);

  const [reminderTimes, setReminderTimes] =
    useState<ReminderTimes>(defaultReminderTimes);

  const [saving, setSaving] = useState(false);

  // Saved reminder settings load kirima
  useEffect(() => {
    const loadReminders = async () => {
      try {
        const settings = await getReminderSettings();
        const times = await getReminderTimes();

        setReminderSettings(settings);
        setReminderTimes(times);
      } catch (error) {
        console.log('Unable to load reminders:', error);
      }
    };

    loadReminders();
  }, []);

  // Enabled reminders nawatha schedule kirima
  const rebuildReminders = async (
    settings: ReminderSettings,
    times: ReminderTimes,
  ) => {
    await cancelAllReminders();

    const reminderTypes: ReminderType[] = [
      'water',
      'exercise',
      'sleep',
    ];

    for (const type of reminderTypes) {
      if (settings[type]) {
        await scheduleReminder(
          type,
          times[type].hour,
          times[type].minute,
        );
      }
    }
  };

  // Reminder ON / OFF kirima
  const handleToggleReminder = async (type: ReminderType) => {
    if (saving) return;

    const newStatus = !reminderSettings[type];

    try {
      setSaving(true);

      // Permission request karanne reminder ON karaddi pamanai
      if (newStatus) {
        const permissionGranted =
          await requestNotificationPermission();

        if (!permissionGranted) {
          Alert.alert(
            'Permission Required',
            'Please allow notifications from your device settings to receive wellness reminders.',
          );
          return;
        }
      }

      const updatedSettings: ReminderSettings = {
        ...reminderSettings,
        [type]: newStatus,
      };

      await saveReminderSettings(updatedSettings, reminderTimes);

      await rebuildReminders(updatedSettings, reminderTimes);

      setReminderSettings(updatedSettings);

      Alert.alert(
        'Success',
        `${type.charAt(0).toUpperCase() + type.slice(1)} reminder ${
          newStatus ? 'enabled' : 'disabled'
        } successfully.`,
      );
    } catch (error) {
      console.log('Reminder toggle error:', error);

      Alert.alert(
        'Error',
        'Unable to update reminder. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Reminder time minutes 30n wenas kirima
  const handleChangeTime = async (
    type: ReminderType,
    direction: number,
  ) => {
    if (saving) return;

    try {
      setSaving(true);

      const currentTime = reminderTimes[type];

      let totalMinutes =
        currentTime.hour * 60 +
        currentTime.minute +
        direction * 30;

      // Dawase time range eka athule thabima
      totalMinutes = (totalMinutes + 1440) % 1440;

      const updatedTimes: ReminderTimes = {
        ...reminderTimes,
        [type]: {
          hour: Math.floor(totalMinutes / 60),
          minute: totalMinutes % 60,
        },
      };

      await saveReminderSettings(reminderSettings, updatedTimes);

      if (reminderSettings[type]) {
        await rebuildReminders(reminderSettings, updatedTimes);
      }

      setReminderTimes(updatedTimes);
    } catch (error) {
      console.log('Reminder time error:', error);

      Alert.alert(
        'Error',
        'Unable to update reminder time.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Time eka display kirima
  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
  };

  // Reminder card display kirima
  const renderReminderCard = (
    type: ReminderType,
    emoji: string,
    title: string,
    description: string,
  ) => {
    const enabled = reminderSettings[type];
    const time = reminderTimes[type];

    return (
      <View style={styles.reminderCard} key={type}>
        <View style={styles.reminderTop}>
          <View style={styles.optionIcon}>
            <Text style={styles.optionEmoji}>{emoji}</Text>
          </View>

          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>{title}</Text>

            <Text style={styles.optionDescription}>
              {description}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.toggleButton,
              enabled && styles.toggleButtonActive,
            ]}
            onPress={() => handleToggleReminder(type)}
            disabled={saving}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.toggleText,
                enabled && styles.toggleTextActive,
              ]}
            >
              {enabled ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timeContainer}>
          <Text style={styles.timeLabel}>Reminder Time</Text>

          <View style={styles.timeControls}>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => handleChangeTime(type, -1)}
              disabled={saving}
            >
              <Text style={styles.timeButtonText}>−</Text>
            </TouchableOpacity>

            <Text style={styles.timeText}>
              {formatTime(time.hour, time.minute)}
            </Text>

            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => handleChangeTime(type, 1)}
              disabled={saving}
            >
              <Text style={styles.timeButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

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

        {/* Smart Reminders */}
        <Text style={styles.sectionTitle}>
          SMART REMINDERS
        </Text>

        <View style={styles.reminderInfo}>
          <Text style={styles.reminderInfoEmoji}>🔔</Text>

          <Text style={styles.reminderInfoText}>
            Set daily reminders to stay consistent with your
            wellness routine. Use + and − to change the time
            by 30 minutes.
          </Text>
        </View>

        {renderReminderCard(
          'water',
          '💧',
          'Water Reminder',
          'Remember to stay hydrated',
        )}

        {renderReminderCard(
          'exercise',
          '🏃',
          'Exercise Reminder',
          'Keep your body active',
        )}

        {renderReminderCard(
          'sleep',
          '🌙',
          'Sleep Reminder',
          'Make time for a peaceful sleep',
        )}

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

  // Smart Reminder styles
  reminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20,75,59,0.88)',
    marginHorizontal: 17,
    padding: 14,
    borderRadius: 15,
    marginBottom: 13,
  },

  reminderInfoEmoji: {
    fontSize: 23,
    marginRight: 10,
  },

  reminderInfoText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 19,
  },

  reminderCard: {
    backgroundColor: 'rgba(255,255,255,0.84)',
    padding: 16,
    borderRadius: 18,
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

  reminderTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  toggleButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E8ECE9',
    borderWidth: 1,
    borderColor: '#CFD9D2',
  },

  toggleButtonActive: {
    backgroundColor: '#168C70',
    borderColor: '#168C70',
  },

  toggleText: {
    color: '#71877B',
    fontSize: 12,
    fontWeight: 'bold',
  },

  toggleTextActive: {
    color: '#FFFFFF',
  },

  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E4ECE6',
  },

  timeLabel: {
    color: '#71877B',
    fontSize: 12,
    fontWeight: '600',
  },

  timeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  timeButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#E2F3EA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  timeButtonText: {
    color: '#168C70',
    fontSize: 21,
    fontWeight: 'bold',
    lineHeight: 25,
  },

  timeText: {
    color: '#203D35',
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 75,
    textAlign: 'center',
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
