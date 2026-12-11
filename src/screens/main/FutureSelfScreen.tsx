
import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

import { useAuth } from '../../hooks/useAuth';

import { getWaterRecords } from '../../services/waterService';
import { getExerciseRecords } from '../../services/exerciseService';
import { getSleepRecords } from '../../services/sleepService';
import { getMealRecords } from '../../services/mealService';
import { getMoodRecords } from '../../services/moodService';

import {
  sendAIMessage,
  AIChatMessage,
  WellnessSummary,
} from '../../services/aiService';

interface WellnessData {
  water: number;
  exercise: number;
  sleep: number;
  meals: number;
  mood: number;
  waterDays: number;
  exerciseDays: number;
  sleepDays: number;
  moodDays: number;
  activeDays: number;
}

const initialData: WellnessData = {
  water: 0,
  exercise: 0,
  sleep: 0,
  meals: 0,
  mood: 0,
  waterDays: 0,
  exerciseDays: 0,
  sleepDays: 0,
  moodDays: 0,
  activeDays: 0,
};

const initialSummary: WellnessSummary = {
  water: {
    totalMl: 0,
    averageDailyMl: 0,
    daysLogged: 0,
  },
  exercise: {
    totalMinutes: 0,
    sessions: 0,
    daysLogged: 0,
  },
  sleep: {
    totalMinutes: 0,
    averageHours: 0,
    daysLogged: 0,
  },
  meals: {
    totalCalories: 0,
    mealsLogged: 0,
    averageDailyCalories: 0,
  },
  mood: {
    mostCommon: 'No records',
    averageEnergy: 0,
    daysLogged: 0,
  },
};

const wallpaper =
  'https://i.pinimg.com/1200x/7c/09/ef/7c09ef2db71282b61d8beec2e46ee7b5.jpg';

const quickQuestions = [
  'How much water did I drink this week?',
  'How was my wellness this week?',
  'How can I improve my sleep routine?',
  'Give me a simple healthy daily routine.',
];

export default function FutureSelfScreen() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [data, setData] = useState<WellnessData>(initialData);
  const [wellnessSummary, setWellnessSummary] =
    useState<WellnessSummary>(initialSummary);

  // Simulator goals
  const [waterGoal, setWaterGoal] = useState(2000);
  const [exerciseGoal, setExerciseGoal] = useState(30);
  const [sleepGoal, setSleepGoal] = useState(8);

  // AI Chat states
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');


  const storageKey = user?.uid
    ? `vitaloop_ai_chat_${user.uid}`
    : null;

  // Load previous chat messages from this device
  useEffect(() => {
    let isActive = true;

    const loadChatHistory = async () => {
      if (!storageKey) {
        setMessages([]);
        return;
      }

      try {
        const savedMessages = await AsyncStorage.getItem(storageKey);

        if (savedMessages && isActive) {
          const parsedMessages: unknown = JSON.parse(savedMessages);

          if (Array.isArray(parsedMessages)) {
            const validMessages = parsedMessages.filter(
              (item): item is AIChatMessage =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string',
            );

            setMessages(validMessages);
          }
        } else if (isActive) {
          setMessages([]);
        }
      } catch (err) {
        console.error('Chat history loading error:', err);
      }
    };

    loadChatHistory();

    return () => {
      isActive = false;
    };
  }, [storageKey]);

  // Save chat messages on this device
  useEffect(() => {
    if (!storageKey) return;

    const saveChatHistory = async () => {
      try {
        await AsyncStorage.setItem(
          storageKey,
          JSON.stringify(messages),
        );
      } catch (err) {
        console.error('Chat history saving error:', err);
      }
    };

    saveChatHistory();
  }, [messages, storageKey]);

  // Load records from Firestore
  const loadData = useCallback(async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const [
        waterRecords,
        exerciseRecords,
        sleepRecords,
        mealRecords,
        moodRecords,
      ] = await Promise.all([
        getWaterRecords(user.uid),
        getExerciseRecords(user.uid),
        getSleepRecords(user.uid),
        getMealRecords(user.uid),
        getMoodRecords(user.uid),
      ]);

      // Last 7 calendar dates
      const dates: string[] = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        dates.push(`${year}-${month}-${day}`);
      }

      const weeklyWater = waterRecords.filter(
        (record) => dates.includes(record.date),
      );

      const weeklyExercise = exerciseRecords.filter(
        (record) => dates.includes(record.date),
      );

      const weeklySleep = sleepRecords.filter(
        (record) => dates.includes(record.date),
      );

      const weeklyMeals = mealRecords.filter(
        (record) => dates.includes(record.date),
      );

      const weeklyMood = moodRecords.filter(
        (record) => dates.includes(record.date),
      );

      const waterTotal = weeklyWater.reduce(
        (total, record) =>
          total + Number(record.amountMl || 0),
        0,
      );

      const exerciseTotal = weeklyExercise.reduce(
        (total, record) =>
          total + Number(record.durationMinutes || 0),
        0,
      );

      const sleepTotal = weeklySleep.reduce(
        (total, record) =>
          total + Number(record.totalMinutes || 0),
        0,
      );

      const mealTotal = weeklyMeals.reduce(
        (total, record) =>
          total + Number(record.calories || 0),
        0,
      );

      const moodTotal = weeklyMood.reduce(
        (total, record) =>
          total + Number(record.energyLevel || 0),
        0,
      );

      const moodAverage =
        weeklyMood.length > 0
          ? moodTotal / weeklyMood.length
          : 0;

      const activeDates = new Set([
        ...weeklyWater.map((record) => record.date),
        ...weeklyExercise.map((record) => record.date),
        ...weeklySleep.map((record) => record.date),
        ...weeklyMeals.map((record) => record.date),
        ...weeklyMood.map((record) => record.date),
      ]);

      const waterDays = new Set(
        weeklyWater.map((record) => record.date),
      ).size;

      const exerciseDays = new Set(
        weeklyExercise.map((record) => record.date),
      ).size;

      const sleepDays = new Set(
        weeklySleep.map((record) => record.date),
      ).size;

      const moodDays = new Set(
        weeklyMood.map((record) => record.date),
      ).size;

      setData({
        water: waterTotal,
        exercise: exerciseTotal,
        sleep: sleepTotal,
        meals: mealTotal,
        mood: Number(moodAverage.toFixed(1)),
        waterDays,
        exerciseDays,
        sleepDays,
        moodDays,
        activeDays: activeDates.size,
      });

      // Find most frequently recorded mood
      const moodCounts: Record<string, number> = {};

      weeklyMood.forEach((record) => {
        const moodName = String(record.mood || 'Unknown');
        moodCounts[moodName] = (moodCounts[moodName] || 0) + 1;
      });

      const mostCommonMood =
        Object.keys(moodCounts).length > 0
          ? Object.entries(moodCounts).sort(
              (a, b) => b[1] - a[1],
            )[0][0]
          : 'No records';

      // Prepare safe summary for AI
      // No names, user IDs, notes or personal identifiers are included.
      setWellnessSummary({
        water: {
          totalMl: waterTotal,
          averageDailyMl: Math.round(waterTotal / 7),
          daysLogged: waterDays,
        },

        exercise: {
          totalMinutes: exerciseTotal,
          sessions: weeklyExercise.length,
          daysLogged: exerciseDays,
        },

        sleep: {
          totalMinutes: sleepTotal,
          averageHours: Number(
            (sleepTotal / 7 / 60).toFixed(1),
          ),
          daysLogged: sleepDays,
        },

        meals: {
          totalCalories: mealTotal,
          mealsLogged: weeklyMeals.length,
          averageDailyCalories: Math.round(mealTotal / 7),
        },

        mood: {
          mostCommon: mostCommonMood,
          averageEnergy: Number(moodAverage.toFixed(1)),
          daysLogged: moodDays,
        },
      });
    } catch (err) {
      console.error('Future Self loading error:', err);
      setError('Unable to load your wellness records.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  // Send message to AI Wellness Assistant
  const handleSendMessage = async (question?: string) => {
    const messageText = (question || inputMessage).trim();

    if (!messageText || chatLoading || !user) return;

    setInputMessage('');
    setChatError('');

    const userMessage: AIChatMessage = {
      role: 'user',
      text: messageText,
    };

    const previousMessages = messages;

    setMessages((prev) => [...prev, userMessage]);
    setChatLoading(true);

    try {
      // Get secure Firebase authentication token
      const idToken = await user.getIdToken();

      const reply = await sendAIMessage({
        idToken,
        message: messageText,
        wellnessSummary,
        history: previousMessages.slice(-8),
      });

      const assistantMessage: AIChatMessage = {
        role: 'model',
        text: reply,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('AI chat error:', err);

      setChatError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to AI Assistant. Please try again.',
      );
    } finally {
      setChatLoading(false);
    }
  };

  // Clear saved chat
  const handleClearChat = async () => {
    if (chatLoading) return;

    setMessages([]);
    setChatError('');

    if (storageKey) {
      try {
        await AsyncStorage.removeItem(storageKey);
      } catch (err) {
        console.error('Chat clearing error:', err);
      }
    }
  };

  // Actual progress compared with selected weekly goals
  const waterProgress = Math.min(
    100,
    Math.round((data.water / (waterGoal * 7)) * 100),
  );

  const exerciseProgress = Math.min(
    100,
    Math.round((data.exercise / (exerciseGoal * 7)) * 100),
  );

  const sleepProgress = Math.min(
    100,
    Math.round((data.sleep / (sleepGoal * 60 * 7)) * 100),
  );

  const overallProgress = Math.round(
    (waterProgress + exerciseProgress + sleepProgress) / 3,
  );

  const averageSleep = data.sleep / (7 * 60);

  // Next 7 days: goal-based plan
  const forecastDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index + 1);

    return {
      day: date.toLocaleDateString('en-US', {
        weekday: 'short',
      }),
      date: date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
      }),
    };
  });

  if (loading) {
    return (
      <View style={styles.loader}>
        <Image
          source={{ uri: wallpaper }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <ActivityIndicator size="large" color="#168C70" />

        <Text style={styles.loadingText}>
          Preparing your future wellness plan...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Image
        source={{ uri: wallpaper }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <View style={styles.overlay} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTag}>
              BUILD YOUR BETTER TOMORROW
            </Text>

            <Text style={styles.headerTitle}>
              Future Self ✨
            </Text>

            <Text style={styles.headerSubtitle}>
              Imagine what small changes can do for your future.
            </Text>
          </View>

          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          {/* Habit Impact Simulator */}
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>
              🔮 Habit Impact Simulator
            </Text>

            <Text style={styles.sectionSubtitle}>
              Change your daily goals and explore your weekly progress.
            </Text>
          </View>

          <View style={styles.mainCard}>
            <Text style={styles.cardIntro}>
              Adjust your goals below. Your progress updates
              according to your existing wellness records.
            </Text>

            {/* Water Goal */}
            <View style={styles.goalItem}>
              <Text style={styles.goalTitle}>
                💧 Daily Water Goal
              </Text>

              <View style={styles.goalControls}>
                <TouchableOpacity
                  style={styles.goalButton}
                  onPress={() =>
                    setWaterGoal((prev) => Math.max(500, prev - 250))
                  }
                >
                  <Text style={styles.goalButtonText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.goalValue}>
                  {waterGoal} ml
                </Text>

                <TouchableOpacity
                  style={styles.goalButton}
                  onPress={() =>
                    setWaterGoal((prev) => Math.min(5000, prev + 250))
                  }
                >
                  <Text style={styles.goalButtonText}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${waterProgress}%` },
                  ]}
                />
              </View>

              <Text style={styles.progressText}>
                {waterProgress}% of selected weekly goal
              </Text>
            </View>

            {/* Exercise Goal */}
            <View style={styles.goalItem}>
              <Text style={styles.goalTitle}>
                🏃 Daily Exercise Goal
              </Text>

              <View style={styles.goalControls}>
                <TouchableOpacity
                  style={styles.goalButton}
                  onPress={() =>
                    setExerciseGoal((prev) => Math.max(10, prev - 10))
                  }
                >
                  <Text style={styles.goalButtonText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.goalValue}>
                  {exerciseGoal} min
                </Text>

                <TouchableOpacity
                  style={styles.goalButton}
                  onPress={() =>
                    setExerciseGoal((prev) => Math.min(120, prev + 10))
                  }
                >
                  <Text style={styles.goalButtonText}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${exerciseProgress}%` },
                  ]}
                />
              </View>

              <Text style={styles.progressText}>
                {exerciseProgress}% of selected weekly goal
              </Text>
            </View>

            {/* Sleep Goal */}
            <View style={styles.goalItem}>
              <Text style={styles.goalTitle}>
                😴 Daily Sleep Goal
              </Text>

              <View style={styles.goalControls}>
                <TouchableOpacity
                  style={styles.goalButton}
                  onPress={() =>
                    setSleepGoal((prev) => Math.max(5, prev - 1))
                  }
                >
                  <Text style={styles.goalButtonText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.goalValue}>
                  {sleepGoal} hours
                </Text>

                <TouchableOpacity
                  style={styles.goalButton}
                  onPress={() =>
                    setSleepGoal((prev) => Math.min(12, prev + 1))
                  }
                >
                  <Text style={styles.goalButtonText}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${sleepProgress}%` },
                  ]}
                />
              </View>

              <Text style={styles.progressText}>
                {sleepProgress}% of selected weekly goal
              </Text>
            </View>

            {/* Simulator Result */}
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>
                WEEKLY GOAL PROGRESS
              </Text>

              <Text style={styles.resultValue}>
                {overallProgress}%
              </Text>

              <Text style={styles.resultDescription}>
                Based on your recorded activities and selected goals.
              </Text>
            </View>
          </View>

          {/* 7-Day Forecast */}
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>
              📅 Your 7-Day Wellness Forecast
            </Text>

            <Text style={styles.sectionSubtitle}>
              Your goal-based plan for the next seven days.
            </Text>
          </View>

          <View style={styles.mainCard}>
            <View style={styles.forecastIntro}>
              <Text style={styles.forecastIntroEmoji}>🌤️</Text>

              <Text style={styles.forecastIntroText}>
                If you follow your selected goals, this is
                the daily wellness plan you can aim for.
              </Text>
            </View>

            {forecastDays.map((item, index) => (
              <View style={styles.forecastRow} key={index}>
                <View style={styles.forecastDate}>
                  <Text style={styles.forecastDay}>
                    {item.day}
                  </Text>

                  <Text style={styles.forecastDateText}>
                    {item.date}
                  </Text>
                </View>

                <View style={styles.forecastTargets}>
                  <Text style={styles.forecastTarget}>
                    💧 {waterGoal} ml
                  </Text>

                  <Text style={styles.forecastTarget}>
                    🏃 {exerciseGoal} min
                  </Text>

                  <Text style={styles.forecastTarget}>
                    😴 {sleepGoal} hrs
                  </Text>
                </View>

                <View style={styles.forecastNumber}>
                  <Text style={styles.forecastNumberText}>
                    {index + 1}
                  </Text>
                </View>
              </View>
            ))}

            <Text style={styles.forecastNote}>
              These are suggested daily targets, not predictions
              of actual future activity.
            </Text>
          </View>

          {/* AI Wellness Assistant */}
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>
              🤖 AI Wellness Assistant
            </Text>

            <Text style={styles.sectionSubtitle}>
              Ask questions about your VitaLoop records and wellness habits.
            </Text>
          </View>

          <View style={styles.chatCard}>
            {/* Chat header */}
            <View style={styles.chatHeader}>
              <View style={styles.chatAvatar}>
                <Text style={styles.chatAvatarEmoji}>🌿</Text>
              </View>

              <View style={styles.chatHeaderText}>
                <Text style={styles.chatName}>
                  VitaLoop AI
                </Text>

                <Text style={styles.chatStatus}>
                  Your personal wellness assistant
                </Text>
              </View>

              <View style={styles.onlineIndicator} />
            </View>

            <View style={styles.chatDivider} />

            {/* Welcome message */}
            {messages.length === 0 && (
              <View style={styles.welcomeMessage}>
                <Text style={styles.welcomeEmoji}>👋</Text>

                <Text style={styles.welcomeTitle}>
                  Hello! How can I help you?
                </Text>

                <Text style={styles.welcomeDescription}>
                  Ask me about your water intake, exercise,
                  sleep, meals, mood or healthy daily habits.
                </Text>
              </View>
            )}

            {/* Chat messages */}
            <ScrollView
  style={styles.messagesContainer}
  nestedScrollEnabled
  showsVerticalScrollIndicator={false}
>
              {messages.map((item, index) => (
                <View
                  key={`${index}-${item.role}`}
                  style={[
                    styles.messageRow,
                    item.role === 'user'
                      ? styles.userMessageRow
                      : styles.aiMessageRow,
                  ]}
                >
                  {item.role === 'model' && (
                    <View style={styles.aiSmallAvatar}>
                      <Text>🌿</Text>
                    </View>
                  )}

                  <View
                    style={[
                      styles.messageBubble,
                      item.role === 'user'
                        ? styles.userBubble
                        : styles.aiBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        item.role === 'user'
                          ? styles.userMessageText
                          : styles.aiMessageText,
                      ]}
                    >
                      {item.text}
                    </Text>
                  </View>
                </View>
              ))}

              {chatLoading && (
                <View style={styles.typingRow}>
                  <View style={styles.aiSmallAvatar}>
                    <Text>🌿</Text>
                  </View>

                  <View style={styles.typingBubble}>
                    <ActivityIndicator
                      size="small"
                      color="#168C70"
                    />

                    <Text style={styles.typingText}>
                      AI is thinking...
                    </Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Chat error */}
            {chatError ? (
              <View style={styles.chatErrorBox}>
                <Text style={styles.chatErrorText}>
                  {chatError}
                </Text>
              </View>
            ) : null}

            {/* Quick questions */}
            {messages.length === 0 && (
              <View style={styles.quickQuestions}>
                <Text style={styles.quickTitle}>
                  Try asking
                </Text>

                {quickQuestions.map((question, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.quickQuestionButton}
                    disabled={chatLoading}
                    onPress={() => handleSendMessage(question)}
                  >
                    <Text style={styles.quickQuestionText}>
                      {question}
                    </Text>

                    <Text style={styles.quickArrow}>›</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Input area */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.chatInput}
                value={inputMessage}
                onChangeText={setInputMessage}
                placeholder="Ask your wellness question..."
                placeholderTextColor="#91A59A"
                multiline
                maxLength={1000}
                editable={!chatLoading}
                onSubmitEditing={() => handleSendMessage()}
                blurOnSubmit={false}
              />

              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!inputMessage.trim() || chatLoading) &&
                    styles.sendButtonDisabled,
                ]}
                disabled={!inputMessage.trim() || chatLoading}
                onPress={() => handleSendMessage()}
              >
                {chatLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.sendButtonText}>➤</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Chat actions */}
            {messages.length > 0 && (
              <TouchableOpacity
                style={styles.clearChatButton}
                disabled={chatLoading}
                onPress={handleClearChat}
              >
                <Text style={styles.clearChatText}>
                  Clear conversation
                </Text>
              </TouchableOpacity>
            )}

            <Text style={styles.chatFooter}>
              Chat history is saved on this device.
            </Text>
          </View>

          {/* Disclaimer */}
          <Text style={styles.disclaimer}>
            Wellness information and suggestions are for
            general educational purposes only. AI responses
            are not medical advice, diagnosis or treatment.
            Consult a qualified healthcare professional
            about medical concerns.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#E5F4EC',
  },

  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(35, 95, 55, 0.20)',
  },

  content: {
    paddingBottom: 35,
  },

  // Header
  header: {
    backgroundColor: 'rgba(20, 75, 59, 0.93)',
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerTag: {
    color: '#BCE8D4',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 12,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#E0F3E9',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 20,
  },

  // Section headings
  sectionHeading: {
    marginHorizontal: 18,
    marginTop: 25,
    marginBottom: 4,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    color: '#E2F1E8',
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },

  // Main card
  mainCard: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    marginHorizontal: 16,
    marginTop: 14,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    elevation: 4,
  },

  cardIntro: {
    color: '#667F73',
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 8,
  },

  // Simulator
  goalItem: {
    marginTop: 19,
  },

  goalTitle: {
    color: '#203D35',
    fontSize: 14,
    fontWeight: 'bold',
  },

  goalControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },

  goalButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#168C70',
    justifyContent: 'center',
    alignItems: 'center',
  },

  goalButtonText: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },

  goalValue: {
    color: '#168C70',
    fontSize: 17,
    fontWeight: 'bold',
    width: 120,
    textAlign: 'center',
  },

  progressBackground: {
    height: 9,
    backgroundColor: '#DCECE3',
    borderRadius: 10,
    marginTop: 12,
    overflow: 'hidden',
  },

  progressFill: {
    height: 9,
    backgroundColor: '#168C70',
    borderRadius: 10,
  },

  progressText: {
    color: '#667F73',
    fontSize: 11,
    marginTop: 6,
  },

  resultCard: {
    backgroundColor: '#144B3B',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    marginTop: 25,
  },

  resultLabel: {
    color: '#BCE8D4',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  resultValue: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold',
    marginTop: 8,
  },

  resultDescription: {
    color: '#E0F3E9',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },

  // Forecast
  forecastIntro: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5ED',
    padding: 13,
    borderRadius: 14,
    marginBottom: 12,
  },

  forecastIntroEmoji: {
    fontSize: 28,
    marginRight: 10,
  },

  forecastIntroText: {
    flex: 1,
    color: '#45685A',
    fontSize: 12,
    lineHeight: 18,
  },

  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#E5EEE8',
  },

  forecastDate: {
    width: 55,
  },

  forecastDay: {
    color: '#203D35',
    fontSize: 14,
    fontWeight: 'bold',
  },

  forecastDateText: {
    color: '#81958B',
    fontSize: 10,
    marginTop: 3,
  },

  forecastTargets: {
    flex: 1,
    marginLeft: 8,
  },

  forecastTarget: {
    color: '#45685A',
    fontSize: 11,
    marginVertical: 2,
  },

  forecastNumber: {
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: '#DDF1E5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  forecastNumberText: {
    color: '#168C70',
    fontSize: 12,
    fontWeight: 'bold',
  },

  forecastNote: {
    color: '#81958B',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 14,
  },

  // AI Chat
  chatCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    marginHorizontal: 16,
    marginTop: 14,
    padding: 16,
    borderRadius: 22,
    elevation: 4,
  },

  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  chatAvatar: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#E2F3EA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  chatAvatarEmoji: {
    fontSize: 25,
  },

  chatHeaderText: {
    flex: 1,
    marginLeft: 11,
  },

  chatName: {
    color: '#203D35',
    fontSize: 15,
    fontWeight: 'bold',
  },

  chatStatus: {
    color: '#81958B',
    fontSize: 10,
    marginTop: 4,
  },

  onlineIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#35B879',
  },

  chatDivider: {
    height: 1,
    backgroundColor: '#E5EEE8',
    marginVertical: 15,
  },

  welcomeMessage: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 18,
  },

  welcomeEmoji: {
    fontSize: 32,
    marginBottom: 10,
  },

  welcomeTitle: {
    color: '#203D35',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  welcomeDescription: {
    color: '#667F73',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
  },

  messagesContainer: {
    maxHeight: 340,
    minHeight: 10,
  },

  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 13,
  },

  userMessageRow: {
    justifyContent: 'flex-end',
  },

  aiMessageRow: {
    justifyContent: 'flex-start',
  },

  aiSmallAvatar: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: '#E2F3EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 7,
  },

  messageBubble: {
    maxWidth: '82%',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 15,
  },

  userBubble: {
    backgroundColor: '#168C70',
    borderBottomRightRadius: 4,
  },

  aiBubble: {
    backgroundColor: '#E8F5ED',
    borderBottomLeftRadius: 4,
  },

  messageText: {
    fontSize: 12,
    lineHeight: 19,
  },

  userMessageText: {
    color: '#FFFFFF',
  },

  aiMessageText: {
    color: '#29483C',
  },

  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
  },

  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 14,
  },

  typingText: {
    color: '#667F73',
    fontSize: 11,
    marginLeft: 8,
  },

  chatErrorBox: {
    backgroundColor: '#FCE8E8',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
  },

  chatErrorText: {
    color: '#A83232',
    fontSize: 11,
    lineHeight: 17,
  },

  // Quick questions
  quickQuestions: {
    marginTop: 12,
  },

  quickTitle: {
    color: '#45685A',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 9,
  },

  quickQuestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F1F8F3',
    borderWidth: 1,
    borderColor: '#DCECE3',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 8,
  },

  quickQuestionText: {
    flex: 1,
    color: '#45685A',
    fontSize: 11,
  },

  quickArrow: {
    color: '#168C70',
    fontSize: 20,
    marginLeft: 8,
  },

  // Input
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F8F3',
    borderWidth: 1,
    borderColor: '#DCECE3',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 15,
  },

  chatInput: {
    flex: 1,
    color: '#203D35',
    fontSize: 12,
    maxHeight: 90,
    minHeight: 38,
    paddingHorizontal: 7,
    paddingVertical: 8,
  },

  sendButton: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: '#168C70',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 7,
  },

  sendButtonDisabled: {
    backgroundColor: '#A8C9B9',
  },

  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },

  clearChatButton: {
    alignSelf: 'center',
    paddingVertical: 11,
    paddingHorizontal: 15,
    marginTop: 5,
  },

  clearChatText: {
    color: '#B45B5B',
    fontSize: 11,
    fontWeight: '600',
  },

  chatFooter: {
    color: '#91A59A',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 5,
  },

  // Disclaimer
  disclaimer: {
    color: '#FFFFFF',
    fontSize: 10,
    textAlign: 'center',
    marginHorizontal: 25,
    marginTop: 18,
    lineHeight: 16,
  },

  // Loading and errors
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E5F4EC',
  },

  loadingText: {
    color: '#168C70',
    fontWeight: '600',
    marginTop: 12,
  },

  errorText: {
    color: '#FFFFFF',
    textAlign: 'center',
    margin: 15,
    backgroundColor: 'rgba(180, 40, 40, 0.75)',
    padding: 12,
    borderRadius: 10,
  },
});
