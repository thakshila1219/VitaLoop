
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

import { useAuth } from '../../context/AuthContext';
import { getWaterRecords } from '../../services/waterService';
import { getExerciseRecords } from '../../services/exerciseService';
import { getSleepRecords } from '../../services/sleepService';
import { getMealRecords } from '../../services/mealService';

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [waterData, setWaterData] = useState<number[]>([]);
  const [exerciseData, setExerciseData] = useState<number[]>([]);
  const [sleepData, setSleepData] = useState<number[]>([]);
  const [mealData, setMealData] = useState<number[]>([]);

  const [labels, setLabels] = useState<string[]>([]);

  const loadProgress = useCallback(async () => {
    if (!user?.uid) return;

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

      const dates: string[] = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        dates.push(`${year}-${month}-${day}`);
      }

      const newLabels = dates.map((date) => {
        const dateObject = new Date(`${date}T12:00:00`);
        return dateObject.toLocaleDateString('en-US', {
          weekday: 'short',
        });
      });

      const weeklyWater = dates.map((date) =>
        waterRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.amountMl || 0),
            0,
          ),
      );

      const weeklyExercise = dates.map((date) =>
        exerciseRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.durationMinutes || 0),
            0,
          ),
      );

      const weeklySleep = dates.map((date) =>
        sleepRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.totalMinutes || 0),
            0,
          ),
      );

      const weeklyMeals = dates.map((date) =>
        mealRecords
          .filter((record) => record.date === date)
          .reduce(
            (total, record) =>
              total + Number(record.calories || 0),
            0,
          ),
      );

      setLabels(newLabels);
      setWaterData(weeklyWater);
      setExerciseData(weeklyExercise);
      setSleepData(weeklySleep);
      setMealData(weeklyMeals);
    } catch (err) {
      console.error('Progress loading error:', err);
      setError('Unable to load progress data.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress]),
  );

  const chartConfig = {
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(22, 140, 112, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(32, 61, 53, ${opacity})`,
    propsForBackgroundLines: {
      stroke: '#E4F1EC',
    },
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#168C70" />
        <Text style={styles.loadingText}>Loading your progress...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Progress</Text>
        <Text style={styles.headerSubtitle}>
          Your last 7 days wellness activity
        </Text>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>💧 Water Intake</Text>
        <Text style={styles.cardDescription}>
          Daily water consumption (ml)
        </Text>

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

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🏃 Exercise</Text>
        <Text style={styles.cardDescription}>
          Daily exercise duration (minutes)
        </Text>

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

      <View style={styles.card}>
        <Text style={styles.cardTitle}>😴 Sleep</Text>
        <Text style={styles.cardDescription}>
          Daily sleep duration (hours)
        </Text>

        <BarChart
          data={{
            labels,
            datasets: [{ data: sleepData.map((value) => Number((value / 60).toFixed(1))) }],
          }}
          width={screenWidth - 60}
          height={220}
          chartConfig={chartConfig}
          yAxisLabel=""
          yAxisSuffix=" h"
          fromZero
          showValuesOnTopOfBars
          style={styles.chart}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🍎 Meals</Text>
        <Text style={styles.cardDescription}>
          Daily calorie intake (kcal)
        </Text>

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

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#D9F5EA',
    fontSize: 14,
    marginTop: 8,
  },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    marginTop: 18,
    padding: 15,
    borderRadius: 18,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#203D35',
  },

  cardDescription: {
    color: '#82928B',
    fontSize: 13,
    marginTop: 6,
    marginBottom: 10,
  },

  chart: {
    borderRadius: 12,
    marginLeft: -10,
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

  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
    margin: 15,
  },
});
