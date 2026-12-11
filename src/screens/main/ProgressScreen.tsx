
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { BarChart } from 'react-native-chart-kit';

import { useAuth } from '../../hooks/useAuth';
import { getWaterRecords } from '../../services/waterService';
import { getExerciseRecords } from '../../services/exerciseService';
import { getSleepRecords } from '../../services/sleepService';
import { getMealRecords } from '../../services/mealService';
import { getMoodRecords } from '../../services/moodService';

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [waterData, setWaterData] = useState<number[]>([]);
  const [exerciseData, setExerciseData] = useState<number[]>([]);
  const [sleepData, setSleepData] = useState<number[]>([]);
  const [mealData, setMealData] = useState<number[]>([]);
  const [moodData, setMoodData] = useState<number[]>([]);

  const [labels, setLabels] = useState<string[]>([]);

  const loadProgress = useCallback(async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      setError('');

      // Load all wellness records together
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

      // Generate the last 7 local calendar dates
      const dates: string[] = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        dates.push(`${year}-${month}-${day}`);
      }

      // Convert dates into weekday labels
      const newLabels = dates.map((date) => {
        const dateObject = new Date(`${date}T12:00:00`);

        return dateObject.toLocaleDateString('en-US', {
          weekday: 'short',
        });
      });

      // Calculate daily water intake
      const weeklyWater = dates.map((date) =>
        waterRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.amountMl || 0),
            0,
          ),
      );

      // Calculate daily exercise duration
      const weeklyExercise = dates.map((date) =>
        exerciseRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.durationMinutes || 0),
            0,
          ),
      );

      // Calculate daily sleep duration
      const weeklySleep = dates.map((date) =>
        sleepRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.totalMinutes || 0),
            0,
          ),
      );

      // Calculate daily calorie intake
      const weeklyMeals = dates.map((date) =>
        mealRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.calories || 0),
            0,
          ),
      );

      // Calculate daily average mood energy level
      const weeklyMood = dates.map((date) => {
        const dailyMoodRecords = moodRecords.filter(
          (record) => record.date === date,
        );

        if (dailyMoodRecords.length === 0) {
          return 0;
        }

        const totalEnergy = dailyMoodRecords.reduce(
          (total, record) =>
            total + Number(record.energyLevel || 0),
          0,
        );

        return Number(
          (totalEnergy / dailyMoodRecords.length).toFixed(1),
        );
      });

      // Update chart states
      setLabels(newLabels);
      setWaterData(weeklyWater);
      setExerciseData(weeklyExercise);
      setSleepData(weeklySleep);
      setMealData(weeklyMeals);
      setMoodData(weeklyMood);

    } catch (err) {
      console.error('Progress loading error:', err);
      setError('Unable to load progress data.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  // Refresh progress whenever this screen is focused
  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress]),
  );

  // Shared chart configuration
  const chartConfig = {
    backgroundGradientFrom: 'rgba(255,255,255,0)',
    backgroundGradientTo: 'rgba(255,255,255,0)',
    decimalPlaces: 0,

    color: (opacity = 1) =>
      `rgba(22, 140, 112, ${opacity})`,

    labelColor: (opacity = 1) =>
      `rgba(32, 61, 53, ${opacity})`,

    fillShadowGradient: '#168C70',
    fillShadowGradientOpacity: 1,

    propsForBackgroundLines: {
      stroke: 'rgba(32, 100, 75, 0.18)',
      strokeDasharray: '4',
    },

    propsForLabels: {
      fontSize: 10,
    },

    barPercentage: 0.65,
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <Image
          source={{
            uri: 'https://i.pinimg.com/1200x/7c/09/ef/7c09ef2db71282b61d8beec2e46ee7b5.jpg',
          }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <View style={styles.loadingOverlay} />

        <ActivityIndicator size="large" color="#168C70" />

        <Text style={styles.loadingText}>
          Loading your progress...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.screenRoot}>
      <Image
        source={{
          uri: 'https://i.pinimg.com/1200x/7c/09/ef/7c09ef2db71282b61d8beec2e46ee7b5.jpg',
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
          <Text style={styles.headerTag}>
            YOUR WELLNESS JOURNEY
          </Text>

          <Text style={styles.headerTitle}>
            Your Progress
          </Text>

          <Text style={styles.headerSubtitle}>
            Small steps every day create a healthier you.
          </Text>

          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>
              LAST 7 DAYS
            </Text>
          </View>
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : null}

        {/* Section Heading */}
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            Weekly Overview
          </Text>

          <Text style={styles.sectionSubtitle}>
            Track your daily wellness activities
          </Text>
        </View>

        {/* Water Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.iconCircle}>
              <Text style={styles.cardEmoji}>💧</Text>
            </View>

            <View style={styles.cardHeadingText}>
              <Text style={styles.cardTitle}>Water Intake</Text>
              <Text style={styles.cardDescription}>
                Daily water consumption (ml)
              </Text>
            </View>
          </View>

          <BarChart
            data={{
              labels,
              datasets: [{ data: waterData }],
            }}
            width={screenWidth - 60}
            height={220}
            chartConfig={chartConfig}
            yAxisLabel=""
            yAxisSuffix=" ml"
            fromZero
            showValuesOnTopOfBars
            style={styles.chart}
          />
        </View>

        {/* Exercise Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.iconCircle}>
              <Text style={styles.cardEmoji}>🏃</Text>
            </View>

            <View style={styles.cardHeadingText}>
              <Text style={styles.cardTitle}>Exercise</Text>
              <Text style={styles.cardDescription}>
                Daily exercise duration (minutes)
              </Text>
            </View>
          </View>

          <BarChart
            data={{
              labels,
              datasets: [{ data: exerciseData }],
            }}
            width={screenWidth - 60}
            height={220}
            chartConfig={chartConfig}
            yAxisLabel=""
            yAxisSuffix=" min"
            fromZero
            showValuesOnTopOfBars
            style={styles.chart}
          />
        </View>

        {/* Sleep Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.iconCircle}>
              <Text style={styles.cardEmoji}>😴</Text>
            </View>

            <View style={styles.cardHeadingText}>
              <Text style={styles.cardTitle}>Sleep</Text>
              <Text style={styles.cardDescription}>
                Daily sleep duration (hours)
              </Text>
            </View>
          </View>

          <BarChart
            data={{
              labels,
              datasets: [
                {
                  data: sleepData.map((value) =>
                    Number((value / 60).toFixed(1)),
                  ),
                },
              ],
            }}
            width={screenWidth - 60}
            height={220}
            chartConfig={{
              ...chartConfig,
              decimalPlaces: 1,
            }}
            yAxisLabel=""
            yAxisSuffix=" h"
            fromZero
            showValuesOnTopOfBars
            style={styles.chart}
          />
        </View>

        {/* Meals Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.iconCircle}>
              <Text style={styles.cardEmoji}>🍎</Text>
            </View>

            <View style={styles.cardHeadingText}>
              <Text style={styles.cardTitle}>Meals</Text>
              <Text style={styles.cardDescription}>
                Daily calorie intake (kcal)
              </Text>
            </View>
          </View>

          <BarChart
            data={{
              labels,
              datasets: [{ data: mealData }],
            }}
            width={screenWidth - 60}
            height={220}
            chartConfig={chartConfig}
            yAxisLabel=""
            yAxisSuffix=" kcal"
            fromZero
            showValuesOnTopOfBars
            style={styles.chart}
          />
        </View>

        {/* Mood & Energy Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.iconCircle}>
              <Text style={styles.cardEmoji}>😊</Text>
            </View>

            <View style={styles.cardHeadingText}>
              <Text style={styles.cardTitle}>
                Mood & Energy
              </Text>

              <Text style={styles.cardDescription}>
                Daily average energy level (1–10)
              </Text>
            </View>
          </View>

          <BarChart
            data={{
              labels,
              datasets: [{ data: moodData }],
            }}
            width={screenWidth - 60}
            height={220}
            chartConfig={{
              ...chartConfig,
              decimalPlaces: 1,
            }}
            yAxisLabel=""
            yAxisSuffix="/10"
            fromZero
            showValuesOnTopOfBars
            style={styles.chart}
          />

          <Text style={styles.moodInfo}>
            Higher values indicate higher reported energy levels.
          </Text>
        </View>

        <Text style={styles.footerText}>
          Keep going! Every healthy choice matters. 🌿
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

  weekBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(220, 247, 231, 0.20)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 17,
    borderWidth: 1,
    borderColor: 'rgba(220, 247, 231, 0.35)',
  },

  weekBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  sectionHeading: {
    marginHorizontal: 18,
    marginTop: 24,
    marginBottom: 2,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  sectionSubtitle: {
    color: '#E2F1E8',
    fontSize: 12,
    marginTop: 5,
  },

  card: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 15,
    marginTop: 17,
    padding: 13,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    elevation: 4,
    shadowColor: '#173D2D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.13,
    shadowRadius: 7,
  },

  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },

  iconCircle: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: 'rgba(226,243,234,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },

  cardEmoji: {
    fontSize: 22,
  },

  cardHeadingText: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203D35',
  },

  cardDescription: {
    color: '#667F73',
    fontSize: 12,
    marginTop: 4,
  },

  chart: {
    borderRadius: 14,
    marginLeft: -10,
  },

  moodInfo: {
    color: '#667F73',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 4,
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

  errorText: {
    color: '#FFFFFF',
    textAlign: 'center',
    margin: 15,
    backgroundColor: 'rgba(180, 40, 40, 0.75)',
    padding: 12,
    borderRadius: 10,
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
