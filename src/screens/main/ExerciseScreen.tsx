
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

import {
  addExerciseRecord,
  getExerciseRecords,
  updateExerciseRecord,
  deleteExerciseRecord,
  ExerciseRecord,
} from '../../services/exerciseService';

const DAILY_GOAL = 60;

const EXERCISE_TYPES = [
  'Walking',
  'Running',
  'Cycling',
  'Gym',
  'Yoga',
  'Swimming',
  'Dancing',
  'Other',
];

// Get today's local date
const getTodayDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function ExerciseScreen() {
  const { user } = useAuth();

  const [activityName, setActivityName] = useState('Walking');
  const [duration, setDuration] = useState('');

  const [records, setRecords] = useState<ExerciseRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);

  const today = getTodayDate();

  // Load exercise records
  const loadRecords = async () => {
    if (!user) {
      setRecords([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getExerciseRecords(user.uid);

      setRecords(data);

      console.log('Exercise Records Loaded:', data);
    } catch (error: any) {
      console.error('Exercise Load Error:', error);

      Alert.alert(
        'Load Error',
        error.message || 'Unable to load exercise records.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [user?.uid]);

  // Filter today's records
  const todayRecords = records.filter(
    (record) => record.date === today
  );

  // Calculate total exercise duration
  const totalDuration = todayRecords.reduce(
    (total, record) => total + Number(record.durationMinutes || 0),
    0
  );

  // Calculate daily progress
  const progress = Math.min(totalDuration / DAILY_GOAL, 1);

  // Add or update exercise record
  const handleSave = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please log in again.');
      return;
    }

    const durationValue = Number(duration);

    if (
      !duration.trim() ||
      !Number.isFinite(durationValue) ||
      durationValue <= 0
    ) {
      Alert.alert(
        'Invalid Duration',
        'Please enter a valid exercise duration.'
      );
      return;
    }

    if (!activityName.trim()) {
      Alert.alert(
        'Invalid Activity',
        'Please select an exercise type.'
      );
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateExerciseRecord(
          editingId,
          activityName,
          durationValue
        );

        Alert.alert(
          'Success',
          'Exercise record updated successfully.'
        );
      } else {
        await addExerciseRecord(
          user.uid,
          activityName,
          durationValue
        );

        Alert.alert(
          'Success',
          'Exercise record added successfully.'
        );
      }

      setDuration('');
      setActivityName('Walking');
      setEditingId(null);

      await loadRecords();
    } catch (error: any) {
      console.error('Exercise Save Error:', error);

      Alert.alert(
        'Save Error',
        error.message || 'Unable to save exercise record.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Select a record for editing
  const handleEdit = (record: ExerciseRecord) => {
    setActivityName(record.activityName);
    setDuration(String(record.durationMinutes));
    setEditingId(record.id);
  };

  // Delete exercise record
  const handleDelete = (recordId: string) => {
    Alert.alert(
      'Delete Exercise',
      'Are you sure you want to delete this exercise record?',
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
              await deleteExerciseRecord(recordId);

              await loadRecords();

              Alert.alert(
                'Success',
                'Exercise record deleted successfully.'
              );
            } catch (error: any) {
              console.error('Exercise Delete Error:', error);

              Alert.alert(
                'Delete Error',
                error.message || 'Unable to delete exercise record.'
              );
            }
          },
        },
      ]
    );
  };

  // Render each exercise record
  const renderRecord = ({ item }: { item: ExerciseRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordInfo}>
        <Text style={styles.recordName}>
          {item.activityName}
        </Text>

        <Text style={styles.recordDuration}>
          {item.durationMinutes} minutes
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
      <Text style={styles.title}>Exercise Tracker</Text>

      <Text style={styles.subtitle}>
        Stay active and build a healthy lifestyle.
      </Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Daily Exercise Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.cardTitle}>
            Today's Exercise
          </Text>

          <Text style={styles.totalDuration}>
            {totalDuration} min
          </Text>

          <Text style={styles.goalText}>
            Daily Goal: {DAILY_GOAL} minutes
          </Text>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%` },
              ]}
            />
          </View>

          <Text style={styles.progressText}>
            {Math.round(progress * 100)}% Completed
          </Text>
        </View>

        {/* Add Exercise Form */}
        <View style={styles.inputCard}>
          <Text style={styles.cardTitle}>
            {editingId ? 'Edit Exercise' : 'Add Exercise'}
          </Text>

          <Text style={styles.inputLabel}>
            Exercise Type
          </Text>

          <View style={styles.typeContainer}>
            {EXERCISE_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  activityName === type && styles.selectedType,
                ]}
                onPress={() => setActivityName(type)}
              >
                <Text
                  style={[
                    styles.typeText,
                    activityName === type && styles.selectedTypeText,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>
            Duration (Minutes)
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter exercise duration"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={duration}
            onChangeText={setDuration}
          />

          <TouchableOpacity
            style={[
              styles.addButton,
              saving && styles.disabledButton,
            ]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.addButtonText}>
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Exercise'
                  : 'Add Exercise'}
            </Text>
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity
              onPress={() => {
                setEditingId(null);
                setDuration('');
                setActivityName('Walking');
              }}
            >
              <Text style={styles.cancelText}>
                Cancel Editing
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Exercise Records */}
        <Text style={styles.sectionTitle}>
          Today's Records
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#168C70"
          />
        ) : (
          <FlatList
            data={todayRecords}
            keyExtractor={(item) => item.id}
            renderItem={renderRecord}
            scrollEnabled={false}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                No exercise records added today.
              </Text>
            }
            contentContainerStyle={styles.listContent}
          />
        )}
      </ScrollView>
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5FAF8',
    padding: 20,
    paddingTop: 55,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#168C70',
  },

  subtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 5,
    marginBottom: 20,
  },

  progressCard: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 18,
    marginBottom: 20,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#263B35',
    marginBottom: 15,
  },

  totalDuration: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#168C70',
  },

  goalText: {
    color: '#777',
    marginTop: 5,
  },

  progressBackground: {
    height: 12,
    backgroundColor: '#E1F0EA',
    borderRadius: 10,
    marginTop: 18,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#168C70',
    borderRadius: 10,
  },

  progressText: {
    color: '#168C70',
    fontWeight: 'bold',
    marginTop: 10,
  },

  inputCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
    elevation: 3,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#263B35',
    marginBottom: 10,
    marginTop: 5,
  },

  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 15,
  },

  typeButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#E5F1EC',
    borderWidth: 1,
    borderColor: '#D6E8E0',
  },

  selectedType: {
    backgroundColor: '#168C70',
    borderColor: '#168C70',
  },

  typeText: {
    color: '#168C70',
    fontSize: 13,
    fontWeight: '600',
  },

  selectedTypeText: {
    color: '#FFFFFF',
  },

  input: {
    backgroundColor: '#F5FAF8',
    borderWidth: 1,
    borderColor: '#D6E8E0',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#263B35',
  },

  addButton: {
    backgroundColor: '#168C70',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },

  disabledButton: {
    opacity: 0.6,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  cancelText: {
    color: '#D9534F',
    textAlign: 'center',
    marginTop: 12,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#263B35',
    marginBottom: 12,
  },

  recordCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  recordInfo: {
    flex: 1,
  },

  recordName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#168C70',
  },

  recordDuration: {
    fontSize: 14,
    color: '#263B35',
    marginTop: 4,
  },

  recordDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
  },

  editButton: {
    backgroundColor: '#168C70',
    padding: 9,
    borderRadius: 8,
  },

  deleteButton: {
    backgroundColor: '#D9534F',
    padding: 9,
    borderRadius: 8,
  },

  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 20,
  },

  listContent: {
    paddingBottom: 30,
  },
});
