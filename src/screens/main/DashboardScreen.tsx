
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';
import { getWaterRecords } from '../../services/waterService';
import { getExerciseRecords } from '../../services/exerciseService';
import { getSleepRecords } from '../../services/sleepService';
import { getMealRecords } from '../../services/mealService';

const WATER_GOAL = 2000;
const EXERCISE_GOAL = 60;
const SLEEP_GOAL = 480;

export default function DashboardScreen() {
  const { user } = useAuth();

  const [waterTotal, setWaterTotal] = useState(0);
  const [exerciseTotal, setExerciseTotal] = useState(0);
  const [sleepTotal, setSleepTotal] = useState(0);
  const [mealCount, setMealCount] = useState(0);
  const [mealCalories, setMealCalories] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getTodayDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const today = getTodayDate();

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const loadDashboardData = useCallback(async () => {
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
      ] = await Promise.all([
        getWaterRecords(user.uid),
        getExerciseRecords(user.uid),
        getSleepRecords(user.uid),
        getMealRecords(user.uid),
      ]);

      const todayWater = waterRecords
        .filter((record) => record.date === today)
        .reduce(
          (total, record) => total + Number(record.amountMl || 0),
          0,
        );

      const todayExercise = exerciseRecords
        .filter((record) => record.date === today)
        .reduce(
          (total, record) =>
            total + Number(record.durationMinutes || 0),
          0,
        );

      const todaySleep = sleepRecords
        .filter((record) => record.date === today)
        .reduce(
          (total, record) => total + Number(record.totalMinutes || 0),
          0,
        );

      const todayMeals = mealRecords.filter(
        (record) => record.date === today,
      );

      const todayMealCalories = todayMeals.reduce(
        (total, record) => total + Number(record.calories || 0),
        0,
      );

      setWaterTotal(todayWater);
      setExerciseTotal(todayExercise);
      setSleepTotal(todaySleep);
      setMealCount(todayMeals.length);
      setMealCalories(todayMealCalories);
    } catch (err) {
      console.error('Dashboard loading error:', err);
      setError('Unable to load your wellness data.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid, today]);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData]),
  );

  const waterProgress = Math.min(waterTotal / WATER_GOAL, 1);
  const exerciseProgress = Math.min(exerciseTotal / EXERCISE_GOAL, 1);
  const sleepProgress = Math.min(sleepTotal / SLEEP_GOAL, 1);

  const userName = user?.email?.split('@')[0] || 'User';

  const renderProgressCard = (
    icon: string,
    title: string,
    value: string,
    progress: number,
    description: string,
  ) => (
    <View style={styles.progressCard}>
      <View style={styles.cardTopRow}>
        <View style={styles.iconContainer}>
          <Text style={styles.cardIcon}>{icon}</Text>
        </View>

        <Text style={styles.percentage}>
          {Math.round(progress * 100)}%
        </Text>
      </View>

      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>{value}</Text>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress * 100}%` },
          ]}
        />
      </View>

      <Text style={styles.cardDescription}>{description}</Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Welcome Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>WELCOME BACK</Text>
            <Text style={styles.name}>Hello, {userName} 👋</Text>
            <Text style={styles.date}>{formattedDate}</Text>
          </View>

          <View style={styles.profileCircle}>
            <Text style={styles.profileInitial}>
              {userName.charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.headerMessage}>
          <Text style={styles.headerMessageTitle}>
            Take care of yourself!
          </Text>
          <Text style={styles.headerMessageText}>
            Small healthy habits create a better life.
          </Text>
        </View>
      </View>

      {/* Today's Summary */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <Text style={styles.sectionSubtitle}>
            Your wellness activities at a glance
          </Text>
        </View>

        <Text style={styles.todayBadge}>TODAY</Text>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#168C70"
          style={styles.loader}
        />
      ) : (
        <>
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <>
              <View style={styles.cardsContainer}>
                {renderProgressCard(
                  '💧',
                  'Water Intake',
                  `${waterTotal.toLocaleString()} / 2,000 ml`,
                  waterProgress,
                  'Stay hydrated throughout the day',
                )}

                {renderProgressCard(
                  '🏃',
                  'Exercise',
                  `${exerciseTotal} / 60 min`,
                  exerciseProgress,
                  'Keep your body active',
                )}

                {renderProgressCard(
                  '😴',
                  'Sleep',
                  `${Math.floor(sleepTotal / 60)}h ${sleepTotal % 60}m / 8h`,
                  sleepProgress,
                  'Get enough rest every night',
                )}
              </View>

              {/* Meals Summary */}
              <View style={styles.mealCard}>
                <View style={styles.mealTopRow}>
                  <View>
                    <Text style={styles.mealTitle}>Nutrition Summary</Text>
                    <Text style={styles.mealSubtitle}>
                      Your meals today
                    </Text>
                  </View>

                  <View style={styles.mealIconContainer}>
                    <Text style={styles.mealIcon}>🍎</Text>
                  </View>
                </View>

                <View style={styles.mealDivider} />

                <View style={styles.mealStats}>
                  <View>
                    <Text style={styles.mealStatValue}>{mealCount}</Text>
                    <Text style={styles.mealStatLabel}>Meals logged</Text>
                  </View>

                  <View style={styles.mealVerticalDivider} />

                  <View>
                    <Text style={styles.calorieValue}>
                      {mealCalories.toLocaleString()}
                    </Text>
                    <Text style={styles.mealStatLabel}>
                      Calories (kcal)
                    </Text>
                  </View>
                </View>
              </View>
            </>
          )}
        </>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerIcon}>🌿</Text>
        <Text style={styles.footerText}>
          Your health is your greatest wealth.
        </Text>
        <Text style={styles.footerSubText}>
          Keep moving towards a healthier you!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8F6',
  },

  content: {
    paddingBottom: 30,
  },

  header: {
    backgroundColor: '#168C70',
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 25,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  greeting: {
    color: '#C8F0DF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  name: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 7,
  },

  date: {
    color: '#D9F5EA',
    fontSize: 13,
    marginTop: 7,
  },

  profileCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#D9F5EA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileInitial: {
    color: '#168C70',
    fontSize: 23,
    fontWeight: 'bold',
  },

  headerMessage: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: 16,
    padding: 15,
    marginTop: 25,
  },

  headerMessageTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  headerMessageText: {
    color: '#D9F5EA',
    fontSize: 12,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 17,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#203D35',
  },

  sectionSubtitle: {
    fontSize: 12,
    color: '#82928B',
    marginTop: 5,
  },

  todayBadge: {
    backgroundColor: '#DDF3E8',
    color: '#168C70',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    overflow: 'hidden',
  },

  cardsContainer: {
    paddingHorizontal: 20,
  },

  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: '#EAF6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cardIcon: {
    fontSize: 23,
  },

  percentage: {
    color: '#168C70',
    fontSize: 14,
    fontWeight: 'bold',
  },

  cardTitle: {
    color: '#203D35',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 14,
  },

  cardValue: {
    color: '#168C70',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 7,
  },

  progressBackground: {
    height: 8,
    backgroundColor: '#E6F0EB',
    borderRadius: 10,
    marginTop: 15,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#239B69',
    borderRadius: 10,
  },

  cardDescription: {
    color: '#82928B',
    fontSize: 12,
    marginTop: 9,
  },

  mealCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 3,
    padding: 20,
    borderRadius: 18,
    elevation: 2,
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },

  mealTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  mealTitle: {
    color: '#203D35',
    fontSize: 17,
    fontWeight: 'bold',
  },

  mealSubtitle: {
    color: '#82928B',
    fontSize: 12,
    marginTop: 5,
  },

  mealIconContainer: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: '#FFF3E2',
    justifyContent: 'center',
    alignItems: 'center',
  },

  mealIcon: {
    fontSize: 23,
  },

  mealDivider: {
    height: 1,
    backgroundColor: '#EDF1EE',
    marginVertical: 18,
  },

  mealStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  mealStatValue: {
    color: '#168C70',
    fontSize: 25,
    fontWeight: 'bold',
  },

  calorieValue: {
    color: '#E69A35',
    fontSize: 25,
    fontWeight: 'bold',
  },

  mealStatLabel: {
    color: '#82928B',
    fontSize: 12,
    marginTop: 5,
  },

  mealVerticalDivider: {
    width: 1,
    height: 45,
    backgroundColor: '#EDF1EE',
  },

  loader: {
    marginVertical: 40,
  },

  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
    margin: 20,
  },

  footer: {
    alignItems: 'center',
    marginTop: 28,
    paddingHorizontal: 20,
  },

  footerIcon: {
    fontSize: 25,
  },

  footerText: {
    color: '#47685A',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
  },

  footerSubText: {
    color: '#91A198',
    fontSize: 11,
    marginTop: 5,
  },
});
