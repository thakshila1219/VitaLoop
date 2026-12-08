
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
  Image,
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

  // Load exercise records from Firestore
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
    } catch (error: any) {
      console.error('Exercise Load Error:', error);

      Alert.alert(
        'Load Error',
        error.message || 'Unable to load exercise records.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [user?.uid]);

  // Filter today's exercise records
  const todayRecords = records.filter(
    (record) => record.date === today,
  );

  // Calculate total exercise duration
  const totalDuration = todayRecords.reduce(
    (total, record) => total + Number(record.durationMinutes || 0),
    0,
  );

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
        'Please enter a valid exercise duration.',
      );
      return;
    }

    if (!activityName.trim()) {
      Alert.alert(
        'Invalid Activity',
        'Please select an exercise type.',
      );
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateExerciseRecord(
          editingId,
          activityName,
          durationValue,
        );

        Alert.alert(
          'Success',
          'Exercise record updated successfully.',
        );
      } else {
        await addExerciseRecord(
          user.uid,
          activityName,
          durationValue,
        );

        Alert.alert(
          'Success',
          'Exercise record added successfully.',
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
        error.message || 'Unable to save exercise record.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Select record for editing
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
                'Exercise record deleted successfully.',
              );
            } catch (error: any) {
              console.error('Exercise Delete Error:', error);

              Alert.alert(
                'Delete Error',
                error.message || 'Unable to delete exercise record.',
              );
            }
          },
        },
      ],
    );
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setDuration('');
    setActivityName('Walking');
  };

  // Render exercise record
  const renderRecord = ({ item }: { item: ExerciseRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordIcon}>
        <Text style={styles.recordIconText}>🏃</Text>
      </View>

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
      {/* Forest background image */}
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/f3/b5/99/f3b599a1281295627038c01660d8c5b6.jpg',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* Background overlay */}
      <View style={styles.backgroundOverlay} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSmall}>
              HEALTHY LIFESTYLE
            </Text>

            <Text style={styles.headerTitle}>
              Exercise Tracker
            </Text>

            <Text style={styles.headerSubtitle}>
              Stay active and keep moving!
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>🏃</Text>
          </View>
        </View>

        {/* Daily Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.cardLabel}>
                TODAY'S ACTIVITY
              </Text>

              <Text style={styles.totalDuration}>
                {totalDuration}
                <Text style={styles.minutesText}> min</Text>
              </Text>

              <Text style={styles.goalText}>
                Daily Goal: {DAILY_GOAL} minutes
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
            {totalDuration >= DAILY_GOAL
              ? 'Great job! You reached your daily goal!'
              : `${DAILY_GOAL - totalDuration} minutes more to reach your goal`}
          </Text>
        </View>

        {/* Add Exercise Form */}
        <View style={styles.inputCard}>
          <View style={styles.formHeading}>
            <View>
              <Text style={styles.cardTitle}>
                {editingId ? 'Edit Exercise' : 'Add Exercise'}
              </Text>

              <Text style={styles.formSubtitle}>
                Record your physical activity
              </Text>
            </View>

            <Text style={styles.formEmoji}>💪</Text>
          </View>

          <Text style={styles.inputLabel}>
            Choose Exercise Type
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
            placeholder="e.g. 30"
            placeholderTextColor="#82968C"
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
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.addButtonText}>
                {editingId ? 'Update Exercise' : '+ Add Exercise'}
              </Text>
            )}
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity onPress={handleCancelEdit}>
              <Text style={styles.cancelText}>
                Cancel Editing
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Today's Records */}
        <View style={styles.recordsHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Today's Records
            </Text>

            <Text style={styles.sectionSubtitle}>
              Your daily activities
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {todayRecords.length}
            </Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#D8F5E5"
            style={styles.loader}
          />
        ) : (
          <FlatList
            data={todayRecords}
            keyExtractor={(item) => item.id}
            renderItem={renderRecord}
            scrollEnabled={false}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Text style={styles.emptyEmoji}>🏃‍♀️</Text>

                <Text style={styles.emptyTitle}>
                  No Activities Yet
                </Text>

                <Text style={styles.emptyText}>
                  Add your first exercise record and start
                  building a healthy routine!
                </Text>
              </View>
            }
            contentContainerStyle={styles.listContent}
          />
        )}

        <Text style={styles.footerText}>
          Small steps every day lead to big results.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DCECE2',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 39, 25, 0.28)',
  },

  header: {
    backgroundColor: 'rgba(20, 91, 65, 0.82)',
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
    color: '#D8F5E7',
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
    color: '#E4F5E9',
    fontSize: 13,
    marginTop: 6,
  },

  headerIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.90)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerEmoji: {
    fontSize: 34,
  },

  progressCard: {
    backgroundColor: 'rgba(221, 244, 230, 0.91)',
    marginHorizontal: 18,
    marginTop: 20,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardLabel: {
    color: '#60796B',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  totalDuration: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#167653',
    marginTop: 8,
  },

  minutesText: {
    fontSize: 17,
    color: '#167653',
  },

  goalText: {
    color: '#61796C',
    fontSize: 13,
    marginTop: 4,
  },

  progressCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressPercentage: {
    color: '#167653',
    fontSize: 20,
    fontWeight: 'bold',
  },

  progressCaption: {
    color: '#71847A',
    fontSize: 9,
    marginTop: 2,
  },

  progressBackground: {
    height: 11,
    backgroundColor: 'rgba(255,255,255,0.85)',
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
    color: '#167653',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 11,
  },

  inputCard: {
    backgroundColor: 'rgba(246, 251, 247, 0.92)',
    marginHorizontal: 18,
    marginTop: 20,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.09,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  formHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  cardTitle: {
    color: '#263B35',
    fontSize: 19,
    fontWeight: 'bold',
  },

  formSubtitle: {
    color: '#71877B',
    fontSize: 12,
    marginTop: 5,
  },

  formEmoji: {
    fontSize: 30,
  },

  inputLabel: {
    color: '#34483F',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 11,
    marginTop: 5,
  },

  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 18,
  },

  typeButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(218, 238, 225, 0.85)',
    borderWidth: 1,
    borderColor: '#C8E1D0',
  },

  selectedType: {
    backgroundColor: '#168C70',
    borderColor: '#168C70',
  },

  typeText: {
    color: '#426B57',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedTypeText: {
    color: '#FFFFFF',
  },

  input: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: '#CDE2D3',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    color: '#263B35',
  },

  addButton: {
    backgroundColor: '#167653',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 18,
  },

  disabledButton: {
    opacity: 0.6,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  cancelText: {
    color: '#D9534F',
    textAlign: 'center',
    marginTop: 14,
    fontWeight: '600',
  },

  recordsHeading: {
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  sectionSubtitle: {
    color: '#E1F0E6',
    fontSize: 12,
    marginTop: 4,
  },

  countBadge: {
    minWidth: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: 'rgba(225, 245, 232, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  countText: {
    color: '#167653',
    fontWeight: 'bold',
  },

  recordCard: {
    backgroundColor: 'rgba(239, 249, 241, 0.93)',
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 15,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  recordIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#D8F0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  recordIconText: {
    fontSize: 25,
  },

  recordInfo: {
    flex: 1,
  },

  recordName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#263B35',
  },

  recordDuration: {
    fontSize: 13,
    color: '#167653',
    fontWeight: '600',
    marginTop: 4,
  },

  recordDate: {
    fontSize: 11,
    color: '#788D80',
    marginTop: 4,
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
    backgroundColor: '#D9534F',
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
    backgroundColor: 'rgba(239, 249, 241, 0.93)',
    marginHorizontal: 18,
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
  },

  emptyEmoji: {
    fontSize: 38,
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#34483F',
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
    marginTop: 25,
  },

  listContent: {
    paddingBottom: 10,
  },

  footerText: {
    textAlign: 'center',
    color: '#F0F8F2',
    fontSize: 11,
    marginTop: 15,
    marginBottom: 25,
  },
});
