
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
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

  // Get today's date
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

  // Load dashboard data from Firebase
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

  // Refresh data whenever Dashboard is focused
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData]),
  );

  // Calculate progress
  const waterProgress = Math.min(waterTotal / WATER_GOAL, 1);
  const exerciseProgress = Math.min(exerciseTotal / EXERCISE_GOAL, 1);
  const sleepProgress = Math.min(sleepTotal / SLEEP_GOAL, 1);

  const userName = user?.email?.split('@')[0] || 'User';

  // Reusable progress card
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

      <Text style={styles.cardDescription}>
        {description}
      </Text>
    </View>
  );

  return (
    <View style={styles.screenRoot}>

      {/* Dashboard Background Image */}
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/fd/67/af/fd67afd9d4bfa3f2402c5a335d8662a6.jpg',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* Light Background Overlay */}
      <View style={styles.backgroundOverlay} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* Welcome Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.welcomeTextContainer}>
              <Text style={styles.greeting}>
                WELCOME BACK
              </Text>

              <Text style={styles.name}>
                Hello, {userName} 👋
              </Text>

              <Text style={styles.date}>
                {formattedDate}
              </Text>
            </View>

            <View style={styles.profileCircle}>
              <Text style={styles.profileInitial}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.headerMessage}>
            <Text style={styles.headerMessageTitle}>
              Take care of yourself! 🌿
            </Text>

            <Text style={styles.headerMessageText}>
              Small healthy habits create a better life.
            </Text>
          </View>
        </View>

        {/* Today's Summary Heading */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Today's Overview
            </Text>

            <Text style={styles.sectionSubtitle}>
              Your wellness activities at a glance
            </Text>
          </View>

          <Text style={styles.todayBadge}>TODAY</Text>
        </View>

        {/* Dashboard Data */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#168C70"
            style={styles.loader}
          />
        ) : (
          <>
            {error ? (
              <Text style={styles.errorText}>
                {error}
              </Text>
            ) : (
              <>
                {/* Progress Cards */}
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

                {/* Nutrition Summary */}
                <View style={styles.mealCard}>
                  <View style={styles.mealTopRow}>
                    <View>
                      <Text style={styles.mealTitle}>
                        Nutrition Summary
                      </Text>

                      <Text style={styles.mealSubtitle}>
                        Your meals today
                      </Text>
                    </View>

                    <View style={styles.mealIconContainer}>
                      <Text style={styles.mealIcon}>
                        🍎
                      </Text>
                    </View>
                  </View>

                  <View style={styles.mealDivider} />

                  <View style={styles.mealStats}>
                    <View>
                      <Text style={styles.mealStatValue}>
                        {mealCount}
                      </Text>

                      <Text style={styles.mealStatLabel}>
                        Meals logged
                      </Text>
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
    </View>
  );
}


const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: '#08291E',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(3, 22, 15, 0.42)',
  },

  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  content: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: 'rgba(3, 30, 22, 0.82)',
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  welcomeTextContainer: {
    flex: 1,
  },

  greeting: {
    color: '#A8D9C0',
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
    color: '#C3DCD0',
    fontSize: 13,
    marginTop: 7,
  },

  profileCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(179, 224, 196, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(220,255,235,0.65)',
  },

  profileInitial: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
  },

  headerMessage: {
    backgroundColor: 'rgba(183, 224, 199, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.17)',
    borderRadius: 18,
    padding: 16,
    marginTop: 25,
  },

  headerMessageTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  headerMessageText: {
    color: '#C6E4D4',
    fontSize: 12,
    marginTop: 6,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 27,
    marginBottom: 17,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  sectionSubtitle: {
    fontSize: 12,
    color: '#C0D6C9',
    marginTop: 5,
  },

  todayBadge: {
    backgroundColor: 'rgba(160, 219, 184, 0.20)',
    color: '#C9F3D9',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(190,255,215,0.25)',
  },

  cardsContainer: {
    paddingHorizontal: 20,
  },

  progressCard: {
    backgroundColor: 'rgba(5, 37, 27, 0.78)',
    borderRadius: 20,
    padding: 19,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(210,255,228,0.22)',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  iconContainer: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: 'rgba(174, 225, 193, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
  },

  cardIcon: {
    fontSize: 24,
  },

  percentage: {
    color: '#BDF0D0',
    fontSize: 14,
    fontWeight: 'bold',
    backgroundColor: 'rgba(129, 207, 157, 0.16)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 15,
    overflow: 'hidden',
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 14,
  },

  cardValue: {
    color: '#A8E6C1',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 7,
  },

  progressBackground: {
    height: 9,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 10,
    marginTop: 15,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#72D49A',
    borderRadius: 10,
  },

  cardDescription: {
    color: '#B7CFC1',
    fontSize: 12,
    marginTop: 10,
  },

  mealCard: {
    backgroundColor: 'rgba(5, 37, 27, 0.82)',
    marginHorizontal: 20,
    marginTop: 3,
    padding: 21,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(210,255,228,0.22)',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },

  mealTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  mealTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  mealSubtitle: {
    color: '#B7CFC1',
    fontSize: 12,
    marginTop: 5,
  },

  mealIconContainer: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: 'rgba(174, 225, 193, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
  },

  mealIcon: {
    fontSize: 24,
  },

  mealDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: 19,
  },

  mealStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  mealStatValue: {
    color: '#A8E6C1',
    fontSize: 26,
    fontWeight: 'bold',
  },

  calorieValue: {
    color: '#F4C879',
    fontSize: 26,
    fontWeight: 'bold',
  },

  mealStatLabel: {
    color: '#B7CFC1',
    fontSize: 12,
    marginTop: 5,
  },

  mealVerticalDivider: {
    width: 1,
    height: 45,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  loader: {
    marginVertical: 45,
  },

  errorText: {
    color: '#FFB4A9',
    textAlign: 'center',
    margin: 20,
  },

  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
  },

  footerIcon: {
    fontSize: 27,
  },

  footerText: {
    color: '#E0F4E7',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 9,
  },

  footerSubText: {
    color: '#B7CFC1',
    fontSize: 11,
    marginTop: 6,
  },
});
