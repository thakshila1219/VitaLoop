
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

export default function DashboardScreen() {
  const { user } = useAuth();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, Welcome!</Text>
        <Text style={styles.name}>
          {user?.email?.split('@')[0] || 'User'}
        </Text>
        <Text style={styles.date}>{today}</Text>
      </View>

      <Text style={styles.sectionTitle}>Your Wellness Today</Text>

      <View style={styles.card}>
        <Text style={styles.cardIcon}>💧</Text>
        <Text style={styles.cardTitle}>Water Intake</Text>
        <Text style={styles.cardValue}>0 / 2000 ml</Text>
        <Text style={styles.cardDescription}>
          Stay hydrated throughout the day
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardIcon}>🏃</Text>
        <Text style={styles.cardTitle}>Exercise</Text>
        <Text style={styles.cardValue}>0 minutes</Text>
        <Text style={styles.cardDescription}>
          Keep your body active
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardIcon}>😴</Text>
        <Text style={styles.cardTitle}>Sleep</Text>
        <Text style={styles.cardValue}>0 hours</Text>
        <Text style={styles.cardDescription}>
          Get enough rest every night
        </Text>
      </View>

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

  cardDescription: {
    color: '#82928B',
    fontSize: 13,
    marginTop: 5,
  },
});
