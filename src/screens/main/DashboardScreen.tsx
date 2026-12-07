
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

const WATER_GOAL = 2000;
const EXERCISE_GOAL = 60;

export default function DashboardScreen() {
  const { user } = useAuth();

  const [waterTotal, setWaterTotal] = useState(0);
  const [exerciseTotal, setExerciseTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Get today's date using local timezone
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

  // Load today's water and exercise records
  const loadDashboardData = useCallback(async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      setError('');

      const [waterRecords, exerciseRecords] = await Promise.all([
        getWaterRecords(user.uid),
        getExerciseRecords(user.uid),
      ]);

      const todayWater = waterRecords
        .filter((record) => record.date === today)
        .reduce((total, record) => total + Number(record.amountMl || 0), 0);

      const todayExercise = exerciseRecords
        .filter((record) => record.date === today)
        .reduce(
          (total, record) =>
            total + Number(record.durationMinutes || 0),
          0,
        );

      setWaterTotal(todayWater);
      setExerciseTotal(todayExercise);
    } catch (err) {
      console.error('Dashboard loading error:', err);
      setError('Unable to load your wellness data.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid, today]);

  // Refresh dashboard whenever the screen becomes active
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData]),
  );

  const waterProgress = Math.min(waterTotal / WATER_GOAL, 1);
  const exerciseProgress = Math.min(exerciseTotal / EXERCISE_GOAL, 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, Welcome!</Text>

        <Text style={styles.name}>
          {user?.email?.split('@')[0] || 'User'}
        </Text>

        <Text style={styles.date}>{formattedDate}</Text>
      </View>

      <Text style={styles.sectionTitle}>Your Wellness Today</Text>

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
          ) : null}

          {/* Water Intake Card */}
          <View style={styles.card}>
            <Text style={styles.cardIcon}>💧</Text>
            <Text style={styles.cardTitle}>Water Intake</Text>

            <Text style={styles.cardValue}>
              {waterTotal} / {WATER_GOAL} ml
            </Text>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${waterProgress * 100}%` },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {Math.round(waterProgress * 100)}% of daily goal
            </Text>

            <Text style={styles.cardDescription}>
              Stay hydrated throughout the day
            </Text>
          </View>

          {/* Exercise Card */}
          <View style={styles.card}>
            <Text style={styles.cardIcon}>🏃</Text>
            <Text style={styles.cardTitle}>Exercise</Text>

            <Text style={styles.cardValue}>
              {exerciseTotal} / {EXERCISE_GOAL} minutes
            </Text>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${exerciseProgress * 100}%` },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {Math.round(exerciseProgress * 100)}% of daily goal
            </Text>

            <Text style={styles.cardDescription}>
              Keep your body active
            </Text>
          </View>
        </>
      )}

      {/* Sleep Card - Coming Later */}
      <View style={styles.card}>
        <Text style={styles.cardIcon}>😴</Text>
        <Text style={styles.cardTitle}>Sleep</Text>
        <Text style={styles.cardValue}>0 hours</Text>
        <Text style={styles.cardDescription}>
          Get enough rest every night
        </Text>
      </View>

      {/* Meals Card - Coming Later */}
      <View style={styles.card}>
        <Text style={styles.cardIcon}>🍎</Text>
        <Text style={styles.cardTitle}>Meals</Text>
        <Text style={styles.cardValue}>No meals logged</Text>
        <Text style={styles.cardDescription}>
          Maintain a balanced diet
        </Text>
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
    paddingBottom: 25,
  },

  header: {
    backgroundColor: '#168C70',
    padding: 25,
    paddingTop: 55,
    paddingBottom: 35,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  greeting: {
    color: '#D9F5EA',
    fontSize: 16,
  },

  name: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 5,
  },

  date: {
    color: '#D9F5EA',
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#203D35',
    margin: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 20,
    borderRadius: 18,
  },

  cardIcon: {
    fontSize: 30,
    marginBottom: 10,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203D35',
  },

  cardValue: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#168C70',
    marginTop: 8,
  },

  progressBackground: {
    height: 9,
    backgroundColor: '#E4F1EC',
    borderRadius: 10,
    marginTop: 15,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#168C70',
    borderRadius: 10,
  },

  progressText: {
    color: '#168C70',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 7,
  },

  cardDescription: {
    color: '#82928B',
    fontSize: 13,
    marginTop: 8,
  },

  loader: {
    marginVertical: 30,
  },

  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
    marginHorizontal: 20,
    marginBottom: 15,
  },
});
