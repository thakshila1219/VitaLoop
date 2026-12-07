
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { useAuth } from '../../context/AuthContext';
import {
  addSleepRecord,
  getSleepRecords,
  updateSleepRecord,
  deleteSleepRecord,
  SleepRecord,
} from '../../services/sleepService';

const DAILY_GOAL = 8;

export default function SleepScreen() {
  const { user } = useAuth();

  const [records, setRecords] = useState<SleepRecord[]>([]);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  function getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  const loadRecords = async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      const data = await getSleepRecords(user.uid);
      setRecords(data);
    } catch (error) {
      console.error('Sleep loading error:', error);
      Alert.alert('Error', 'Unable to load sleep records.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [user?.uid]),
  );

  const today = getTodayDate();

  const todayRecords = records.filter(
    (record) => record.date === today,
  );

  const todayTotalMinutes = todayRecords.reduce(
    (total, record) =>
      total + Number(record.totalMinutes || 0),
    0,
  );

  const todayHours = Math.floor(todayTotalMinutes / 60);
  const todayMinutes = todayTotalMinutes % 60;

  const progress = Math.min(
    todayTotalMinutes / (DAILY_GOAL * 60),
    1,
  );

  const resetForm = () => {
    setHours('');
    setMinutes('');
    setDate(getTodayDate());
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!user?.uid) {
      Alert.alert('Error', 'Please login again.');
      return;
    }

    const sleepHours = Number(hours || 0);
    const sleepMinutes = Number(minutes || 0);

    if (!hours.trim() && !minutes.trim()) {
      Alert.alert('Validation', 'Enter your sleep duration.');
      return;
    }

    if (
      !Number.isInteger(sleepHours) ||
      !Number.isInteger(sleepMinutes) ||
      sleepHours < 0 ||
      sleepMinutes < 0 ||
      sleepMinutes > 59 ||
      sleepHours > 24 ||
      (sleepHours === 24 && sleepMinutes > 0) ||
      (sleepHours === 0 && sleepMinutes === 0)
    ) {
      Alert.alert('Invalid Duration', 'Enter valid sleep hours and minutes.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert('Invalid Date', 'Use YYYY-MM-DD format.');
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateSleepRecord(
          editingId,
          sleepHours,
          sleepMinutes,
          date,
        );
        Alert.alert('Success', 'Sleep record updated successfully.');
      } else {
        await addSleepRecord(
          user.uid,
          sleepHours,
          sleepMinutes,
          date,
        );
        Alert.alert('Success', 'Sleep record added successfully.');
      }

      resetForm();
      await loadRecords();
    } catch (error) {
      console.error('Sleep save error:', error);
      Alert.alert('Error', 'Unable to save sleep record.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (record: SleepRecord) => {
    setHours(String(record.durationHours));
    setMinutes(String(record.durationMinutes));
    setDate(record.date);
    setEditingId(record.id);
  };

  const handleDelete = (recordId: string) => {
    Alert.alert(
      'Delete Sleep Record',
      'Are you sure you want to delete this record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSleepRecord(recordId);
              await loadRecords();
              Alert.alert('Success', 'Sleep record deleted.');
            } catch (error) {
              console.error('Sleep delete error:', error);
              Alert.alert('Error', 'Unable to delete record.');
            }
          },
        },
      ],
    );
  };

  const renderRecord = ({ item }: { item: SleepRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordInfo}>
        <Text style={styles.recordDuration}>
          😴 {item.durationHours}h {item.durationMinutes}m
        </Text>
        <Text style={styles.recordDate}>{item.date}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(item)}
        >
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      data={records}
      keyExtractor={(item) => item.id}
      renderItem={renderRecord}
      ListHeaderComponent={
        <View>
          <Text style={styles.heading}>Sleep Tracker 😴</Text>
          <Text style={styles.subtitle}>
            Track your daily sleeping hours
          </Text>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Today's Sleep</Text>
            <Text style={styles.summaryValue}>
              {todayHours}h {todayMinutes}m
            </Text>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%` },
                ]}
              />
            </View>

            <Text style={styles.goalText}>
              {Math.round(progress * 100)}% of 8-hour goal
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingId ? 'Edit Sleep Record' : 'Add Sleep Record'}
            </Text>

            <Text style={styles.label}>Sleep Hours</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter hours"
              keyboardType="number-pad"
              value={hours}
              onChangeText={setHours}
            />

            <Text style={styles.label}>Sleep Minutes</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter minutes (0 - 59)"
              keyboardType="number-pad"
              value={minutes}
              onChangeText={setMinutes}
            />

            <Text style={styles.label}>Sleep Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2026-12-07"
              value={date}
              onChangeText={setDate}
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editingId ? 'Update Record' : 'Add Sleep Record'}
                </Text>
              )}
            </TouchableOpacity>

            {editingId && (
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={resetForm}
              >
                <Text style={styles.cancelText}>Cancel Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.listTitle}>Sleep History</Text>

          {loading && (
            <ActivityIndicator
              size="large"
              color="#168C70"
              style={styles.loader}
            />
          )}
        </View>
      }
      ListEmptyComponent={
  loading ? undefined : (
    <Text style={styles.emptyText}>
      No sleep records yet. Add your first record!
    </Text>
  )
}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2FAF7',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#203D35',
    marginTop: 35,
  },
  subtitle: {
    color: '#82928B',
    marginTop: 5,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#168C70',
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
  },
  summaryTitle: {
    color: '#D9F5EA',
    fontSize: 16,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  progressBackground: {
    height: 9,
    backgroundColor: '#B4DCCF',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  goalText: {
    color: '#FFFFFF',
    marginTop: 8,
    fontSize: 12,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#203D35',
    marginBottom: 15,
  },
  label: {
    color: '#203D35',
    fontWeight: '600',
    marginBottom: 7,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#F2FAF7',
    borderWidth: 1,
    borderColor: '#DCEBE4',
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
  },
  saveButton: {
    backgroundColor: '#168C70',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: '#168C70',
    fontWeight: 'bold',
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#203D35',
    marginBottom: 15,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recordInfo: {
    flex: 1,
  },
  recordDuration: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203D35',
  },
  recordDate: {
    color: '#82928B',
    marginTop: 5,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#168C70',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#D9534F',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyText: {
    color: '#82928B',
    textAlign: 'center',
    padding: 20,
  },
  loader: {
    marginVertical: 15,
  },
});
