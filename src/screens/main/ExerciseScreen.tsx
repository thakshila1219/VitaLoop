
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

  const todayRecords = records.filter(
    (record) => record.date === today,
  );

  const totalDuration = todayRecords.reduce(
    (total, record) => total + Number(record.durationMinutes || 0),
    0,
  );

  const progress = Math.min(totalDuration / DAILY_GOAL, 1);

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

  const handleEdit = (record: ExerciseRecord) => {
    setActivityName(record.activityName);
    setDuration(String(record.durationMinutes));
    setEditingId(record.id);
  };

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

  const handleCancelEdit = () => {
    setEditingId(null);
    setDuration('');
    setActivityName('Walking');
  };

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
      {/* Forest Background Image */}
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/3b/e4/2f/3be42f022e2665d82d955ee5b0855899.jpg',
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Dark Overlay */}
      <View
        pointerEvents="none"
        style={styles.backgroundOverlay}
      />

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
            placeholderTextColor="#B2CFC0"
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
            color="#C8F0DF"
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
    backgroundColor: '#EAF4ED',
  },

  backgroundImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },

  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(35, 95, 55, 0.18)',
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
    color: '#B9E8D0',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 8,
  },

  headerSubtitle: {
    color: '#E0F1E7',
    fontSize: 13,
    marginTop: 6,
  },

  headerIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerEmoji: {
    fontSize: 42,
  },

  progressCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 20,
    marginTop: 22,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    elevation: 6,
    shadowColor: '#245343',
    shadowOpacity: 0.13,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardLabel: {
    color: '#52776A',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  totalDuration: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#168C70',
    marginTop: 8,
  },

  minutesText: {
    fontSize: 17,
    color: '#168C70',
  },

  goalText: {
    color: '#52776A',
    fontSize: 13,
    marginTop: 4,
  },

  progressCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(22,140,112,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  progressPercentage: {
    color: '#168C70',
    fontSize: 20,
    fontWeight: 'bold',
  },

  progressCaption: {
    color: '#52776A',
    fontSize: 9,
    marginTop: 2,
  },

  progressBackground: {
    height: 11,
    backgroundColor: 'rgba(22,140,112,0.13)',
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
    color: '#168C70',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 11,
  },

  inputCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    marginHorizontal: 20,
    marginTop: 18,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    elevation: 6,
    shadowColor: '#245343',
    shadowOpacity: 0.13,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  formHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  cardTitle: {
    color: '#203D35',
    fontSize: 19,
    fontWeight: 'bold',
  },

  formSubtitle: {
    color: '#668477',
    fontSize: 12,
    marginTop: 5,
  },

  formEmoji: {
    fontSize: 30,
  },

  inputLabel: {
    color: '#245343',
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
    backgroundColor: 'rgba(226,243,234,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.20)',
  },

  selectedType: {
    backgroundColor: '#168C70',
    borderColor: '#168C70',
  },

  typeText: {
    color: '#245343',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedTypeText: {
    color: '#FFFFFF',
  },

  input: {
    backgroundColor: 'rgba(226,243,234,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.22)',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    color: '#203D35',
  },

  addButton: {
    backgroundColor: '#168C70',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#168C70',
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
    color: '#B94B4B',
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
    color: '#203D35',
  },

  sectionSubtitle: {
    color: '#52776A',
    fontSize: 12,
    marginTop: 4,
  },

  countBadge: {
    minWidth: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.20)',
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
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#245343',
    shadowOpacity: 0.12,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },

  recordIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: 'rgba(22,140,112,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.18)',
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
    color: '#203D35',
  },

  recordDuration: {
    fontSize: 13,
    color: '#168C70',
    fontWeight: '600',
    marginTop: 4,
  },

  recordDate: {
    fontSize: 11,
    color: '#668477',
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
    backgroundColor: '#B94B4B',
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
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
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
    color: '#52776A',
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
    color: '#245343',
    fontSize: 11,
    marginTop: 15,
    marginBottom: 25,
  },
});
