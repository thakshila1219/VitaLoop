
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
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

  // Load sleep records
  const loadRecords = async () => {
    if (!user?.uid) {
      setRecords([]);
      return;
    }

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

  // Calculate today's sleep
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

  const remainingMinutes = Math.max(
    DAILY_GOAL * 60 - todayTotalMinutes,
    0,
  );

  // Reset form
  const resetForm = () => {
    setHours('');
    setMinutes('');
    setDate(getTodayDate());
    setEditingId(null);
  };

  // Add or update sleep record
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
      Alert.alert(
        'Invalid Duration',
        'Enter valid sleep hours and minutes.',
      );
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

        Alert.alert(
          'Success',
          'Sleep record updated successfully.',
        );
      } else {
        await addSleepRecord(
          user.uid,
          sleepHours,
          sleepMinutes,
          date,
        );

        Alert.alert(
          'Success',
          'Sleep record added successfully.',
        );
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

  // Select record for editing
  const handleEdit = (record: SleepRecord) => {
    setHours(String(record.durationHours));
    setMinutes(String(record.durationMinutes));
    setDate(record.date);
    setEditingId(record.id);
  };

  // Delete sleep record
  const handleDelete = (recordId: string) => {
    Alert.alert(
      'Delete Sleep Record',
      'Are you sure you want to delete this record?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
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

  // Render sleep record
  const renderRecord = ({ item }: { item: SleepRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordIcon}>
        <Text style={styles.recordEmoji}>😴</Text>
      </View>

      <View style={styles.recordInfo}>
        <Text style={styles.recordDuration}>
          {item.durationHours}h {item.durationMinutes}m
        </Text>

        <Text style={styles.recordSubtitle}>
          Sleep Duration
        </Text>

        <Text style={styles.recordDate}>
          {item.date}
        </Text>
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
    <View style={styles.container}>
      {/* Background Image */}
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/6f/ab/68/6fab68ab17ba6723a47025db632f7d36.jpg',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* Green Background Overlay */}
      <View style={styles.backgroundOverlay} />

      <FlatList
        style={styles.list}
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={renderRecord}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.headerSmall}>
                  REST & RECOVERY
                </Text>

                <Text style={styles.headerTitle}>
                  Sleep Tracker
                </Text>

                <Text style={styles.headerSubtitle}>
                  Better sleep, healthier life.
                </Text>
              </View>

              <View style={styles.headerIcon}>
                <Text style={styles.headerEmoji}>🌙</Text>
              </View>
            </View>

            {/* Sleep Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryLabel}>
                    TODAY'S SLEEP
                  </Text>

                  <Text style={styles.summaryValue}>
                    {todayHours}h {todayMinutes}m
                  </Text>

                  <Text style={styles.goalText}>
                    Daily Goal: 8 hours
                  </Text>
                </View>

                <View style={styles.progressCircle}>
                  <Text style={styles.progressPercentage}>
                    {Math.round(progress * 100)}%
                  </Text>

                  <Text style={styles.progressCaption}>
                    Completed
                  </Text>
                </View>
              </View>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress * 100}%` },
                  ]}
                />
              </View>

              <Text style={styles.progressMessage}>
                {progress >= 1
                  ? 'Great! You reached your sleep goal.'
                  : `${Math.floor(remainingMinutes / 60)}h ${remainingMinutes % 60}m more to reach your goal`}
              </Text>
            </View>

            {/* Add Sleep Form */}
            <View style={styles.formCard}>
              <View style={styles.formHeading}>
                <View>
                  <Text style={styles.formTitle}>
                    {editingId
                      ? 'Edit Sleep Record'
                      : 'Add Sleep Record'}
                  </Text>

                  <Text style={styles.formSubtitle}>
                    Record your sleeping hours
                  </Text>
                </View>

                <Text style={styles.formEmoji}>🛌</Text>
              </View>

              <Text style={styles.label}>
                Sleep Hours
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter hours"
                placeholderTextColor="#82938A"
                keyboardType="number-pad"
                value={hours}
                onChangeText={setHours}
              />

              <Text style={styles.label}>
                Sleep Minutes
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter minutes (0 - 59)"
                placeholderTextColor="#82938A"
                keyboardType="number-pad"
                value={minutes}
                onChangeText={setMinutes}
              />

              <Text style={styles.label}>
                Sleep Date (YYYY-MM-DD)
              </Text>

              <TextInput
                style={styles.input}
                placeholder="2026-12-08"
                placeholderTextColor="#82938A"
                value={date}
                onChangeText={setDate}
              />

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingId
                      ? 'Update Record'
                      : '+ Add Sleep Record'}
                  </Text>
                )}
              </TouchableOpacity>

              {editingId && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={resetForm}
                >
                  <Text style={styles.cancelText}>
                    Cancel Editing
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* History Heading */}
            <View style={styles.historyHeading}>
              <View>
                <Text style={styles.listTitle}>
                  Sleep History
                </Text>

                <Text style={styles.historySubtitle}>
                  Your recorded sleeping hours
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countText}>
                  {records.length}
                </Text>
              </View>
            </View>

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
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>😴</Text>

              <Text style={styles.emptyTitle}>
                No Sleep Records Yet
              </Text>

              <Text style={styles.emptyText}>
                Add your first sleep record and start
                tracking your sleeping routine!
              </Text>
            </View>
          )
        }
        contentContainerStyle={styles.content}
        ListFooterComponent={
          <Text style={styles.footerText}>
            Good sleep is the foundation of good health.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E5F4EC',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(35, 95, 55, 0.18)',
  },

  list: {
    flex: 1,
  },

  content: {
    paddingBottom: 30,
  },

  header: {
    backgroundColor: 'rgba(20, 75, 59, 0.92)',
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerSmall: {
    color: '#BCE8D4',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 8,
  },

  headerSubtitle: {
    color: '#D9F5EA',
    fontSize: 13,
    marginTop: 6,
  },

  headerIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerEmoji: {
    fontSize: 34,
  },

  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 18,
    marginTop: 20,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    elevation: 4,
    shadowColor: '#173D2D',
    shadowOpacity: 0.13,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
  },

  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  summaryLabel: {
    color: '#168C70',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  summaryValue: {
    fontSize: 31,
    fontWeight: 'bold',
    color: '#203D35',
    marginTop: 9,
  },

  goalText: {
    color: '#71877B',
    fontSize: 13,
    marginTop: 5,
  },

  progressCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(226,243,234,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#168C70',
  },

  progressPercentage: {
    color: '#168C70',
    fontSize: 20,
    fontWeight: 'bold',
  },

  progressCaption: {
    color: '#71877B',
    fontSize: 9,
    marginTop: 2,
  },

  progressBackground: {
    height: 11,
    backgroundColor: 'rgba(22,140,112,0.15)',
    borderRadius: 10,
    marginTop: 20,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#168C70',
    borderRadius: 10,
  },

  progressMessage: {
    color: '#245343',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 11,
  },

  formCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 18,
    marginTop: 20,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    elevation: 4,
    shadowColor: '#173D2D',
    shadowOpacity: 0.13,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
  },

  formHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },

  formTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#203D35',
  },

  formSubtitle: {
    color: '#71877B',
    fontSize: 12,
    marginTop: 5,
  },

  formEmoji: {
    fontSize: 30,
  },

  label: {
    color: '#245343',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 12,
  },

  input: {
    backgroundColor: 'rgba(226,243,234,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.18)',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    color: '#203D35',
  },

  saveButton: {
    backgroundColor: '#168C70',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 20,
    elevation: 3,
    shadowColor: '#168C70',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },

  cancelText: {
    color: '#C43D3D',
    fontWeight: 'bold',
  },

  historyHeading: {
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  listTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  historySubtitle: {
    color: '#E0F3E9',
    fontSize: 12,
    marginTop: 4,
  },

  countBadge: {
    minWidth: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  countText: {
    color: '#168C70',
    fontWeight: 'bold',
  },

  recordCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 15,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#173D2D',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  recordIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: 'rgba(226,243,234,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  recordEmoji: {
    fontSize: 25,
  },

  recordInfo: {
    flex: 1,
  },

  recordDuration: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203D35',
  },

  recordSubtitle: {
    fontSize: 12,
    color: '#168C70',
    marginTop: 4,
  },

  recordDate: {
    color: '#71877B',
    marginTop: 4,
    fontSize: 11,
  },

  actions: {
    flexDirection: 'row',
    gap: 6,
  },

  editButton: {
    backgroundColor: '#168C70',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
  },

  deleteButton: {
    backgroundColor: '#C43D3D',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
  },

  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 11,
  },

  emptyCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 18,
    padding: 25,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
  },

  emptyEmoji: {
    fontSize: 38,
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#203D35',
    fontSize: 16,
    fontWeight: 'bold',
  },

  emptyText: {
    color: '#71877B',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  loader: {
    marginVertical: 15,
  },

  footerText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 11,
    marginTop: 15,
    marginBottom: 15,
  },
});
