
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

// App eka open wela thiyeddi notifications display karana widihata configure kirima
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Reminder types
export type ReminderType = 'water' | 'exercise' | 'sleep';

// Reminder details
export interface ReminderSettings {
  water: boolean;
  exercise: boolean;
  sleep: boolean;
}

// Reminder times
export interface ReminderTimes {
  water: { hour: number; minute: number };
  exercise: { hour: number; minute: number };
  sleep: { hour: number; minute: number };
}

// Default reminder settings
export const defaultReminderSettings: ReminderSettings = {
  water: false,
  exercise: false,
  sleep: false,
};

// Default reminder times
export const defaultReminderTimes: ReminderTimes = {
  water: { hour: 8, minute: 0 },
  exercise: { hour: 17, minute: 0 },
  sleep: { hour: 21, minute: 0 },
};

const SETTINGS_KEY = '@vitloop_reminder_settings';
const TIMES_KEY = '@vitloop_reminder_times';

// Notification permission request kirima
export const requestNotificationPermission = async (): Promise<boolean> => {
  const permission = await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    return false;
  }

  // Android notification channel
  await Notifications.setNotificationChannelAsync('wellness-reminders', {
    name: 'Wellness Reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: 'default',
  });

  return true;
};

// Saved reminder settings load kirima
export const getReminderSettings = async (): Promise<ReminderSettings> => {
  try {
    const saved = await AsyncStorage.getItem(SETTINGS_KEY);
    return saved ? JSON.parse(saved) : defaultReminderSettings;
  } catch {
    return defaultReminderSettings;
  }
};

// Saved reminder times load kirima
export const getReminderTimes = async (): Promise<ReminderTimes> => {
  try {
    const saved = await AsyncStorage.getItem(TIMES_KEY);
    return saved ? JSON.parse(saved) : defaultReminderTimes;
  } catch {
    return defaultReminderTimes;
  }
};

// Reminder notification schedule kirima

export const scheduleReminder = async (
  type: ReminderType,
  hour: number,
  minute: number,
): Promise<string> => {
  const messages = {
    water: {
      title: '💧 Time to Drink Water!',
      body: 'Stay hydrated. Take a moment to drink some water.',
    },
    exercise: {
      title: '🏃 Time to Move!',
      body: 'A little physical activity can make your day better.',
    },
    sleep: {
      title: '🌙 Time to Relax!',
      body: 'Prepare for a peaceful and refreshing sleep.',
    },
  };

  return Notifications.scheduleNotificationAsync({
    content: {
      title: messages[type].title,
      body: messages[type].body,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: 'wellness-reminders',
    },
  });
};

// Existing reminders cancel kirima
export const cancelAllReminders = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

// Reminder settings save kirima
export const saveReminderSettings = async (
  settings: ReminderSettings,
  times: ReminderTimes,
): Promise<void> => {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  await AsyncStorage.setItem(TIMES_KEY, JSON.stringify(times));
};
