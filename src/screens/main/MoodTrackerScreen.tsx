
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../../hooks/useAuth';

import {
  addMoodRecord,
  getMoodRecords,
  updateMoodRecord,
  deleteMoodRecord,
  MoodRecord,
} from '../../services/moodService';

const moods = [
  { name: 'Happy', emoji: '😊' },
  { name: 'Calm', emoji: '😌' },
  { name: 'Excited', emoji: '🤩' },
  { name: 'Neutral', emoji: '😐' },
  { name: 'Sad', emoji: '😢' },
  { name: 'Stressed', emoji: '😣' },
];

export default function MoodTrackerScreen() {
  const { user } = useAuth();

  const [selectedMood, setSelectedMood] = useState('');
  const [energy, setEnergy] = useState(5);
  const [note, setNote] = useState('');

  const [records, setRecords] = useState<MoodRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Load mood records from Firestore
  const loadRecords = async () => {
    if (!user) {
      setRecords([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await getMoodRecords(user.uid);
      setRecords(data);
    } catch (error: any) {
      console.error('Mood Load Error:', error);
      Alert.alert(
        'Load Error',
        error.message || 'Unable to load mood records.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [user?.uid]);

  // Save or update mood record
  const handleSave = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please log in again.');
      return;
    }

    if (!selectedMood) {
      Alert.alert('Mood Required', 'Please select your mood.');
      return;
    }

    if (!Number.isInteger(energy) || energy < 1 || energy > 10) {
      Alert.alert(
        'Invalid Energy',
        'Please select an energy level between 1 and 10.',
      );
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateMoodRecord(
          editingId,
          selectedMood,
          energy,
          note.trim(),
        );

        Alert.alert('Success', 'Mood record updated successfully.');
      } else {
        await addMoodRecord(
          user.uid,
          selectedMood,
          energy,
          note.trim(),
        );

        Alert.alert('Success', 'Mood record saved successfully.');
      }

      setSelectedMood('');
      setEnergy(5);
      setNote('');
      setEditingId(null);

      await loadRecords();
    } catch (error: any) {
      console.error('Mood Save Error:', error);

      Alert.alert(
        'Save Error',
        error.message || 'Unable to save mood record.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit mood record
  const handleEdit = (record: MoodRecord) => {
    setSelectedMood(record.mood);
    setEnergy(record.energyLevel);
    setNote(record.note || '');
    setEditingId(record.id);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setSelectedMood('');
    setEnergy(5);
    setNote('');
  };

  // Delete mood record
  const handleDelete = (recordId: string) => {
    Alert.alert(
      'Delete Mood Record',
      'Are you sure you want to delete this mood record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMoodRecord(recordId);

              if (editingId === recordId) {
                handleCancelEdit();
              }

              await loadRecords();

              Alert.alert('Success', 'Mood record deleted successfully.');
            } catch (error: any) {
              console.error('Mood Delete Error:', error);

              Alert.alert(
                'Delete Error',
                error.message || 'Unable to delete mood record.',
              );
            }
          },
        },
      ],
    );
  };

  // Get emoji for saved mood
  const getMoodEmoji = (moodName: string) => {
    return moods.find((item) => item.name === moodName)?.emoji || '😊';
  };

  return (
    <ImageBackground
      source={{
        uri: 'https://i.pinimg.com/736x/19/94/68/1994689ec4aa1cdac8ff5e21ec890cdc.jpg',
      }}
      style={styles.container}
      resizeMode="cover"
      imageStyle={styles.backgroundImage}
    >
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mood & Energy</Text>
          <Text style={styles.headerSubtitle}>
            How are you feeling today?
          </Text>
        </View>

        {/* Mood Selection */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>How is your mood?</Text>

          <View style={styles.moodGrid}>
            {moods.map((mood) => (
              <TouchableOpacity
                key={mood.name}
                style={[
                  styles.moodItem,
                  selectedMood === mood.name && styles.selectedMood,
                ]}
                onPress={() => setSelectedMood(mood.name)}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text style={styles.moodName}>{mood.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Energy Level */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your Energy Level</Text>

          <Text style={styles.energyValue}>{energy}/10</Text>

          <Text style={styles.energyDescription}>
            {energy <= 3
              ? 'Low Energy'
              : energy <= 6
                ? 'Moderate Energy'
                : 'High Energy'}
          </Text>

          <View style={styles.energyGrid}>
            {Array.from({ length: 10 }, (_, index) => index + 1).map(
              (number) => (
                <TouchableOpacity
                  key={number}
                  style={[
                    styles.energyButton,
                    energy === number && styles.selectedEnergy,
                  ]}
                  onPress={() => setEnergy(number)}
                >
                  <Text
                    style={[
                      styles.energyText,
                      energy === number && styles.selectedEnergyText,
                    ]}
                  >
                    {number}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </View>
        </View>

        {/* Daily Note */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Daily Note</Text>

          <Text style={styles.noteDescription}>
            Write something about your day...
          </Text>

          <TextInput
            style={styles.noteInput}
            placeholder="How was your day?"
            placeholderTextColor="#1b251f"
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={300}
            textAlignVertical="top"
          />

          <Text style={styles.characterCount}>
            {note.length}/300
          </Text>
        </View>

        {/* Save / Update Button */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>
              {editingId ? 'Update Mood Record' : 'Save Mood Record'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Cancel Editing */}
        {editingId && (
          <TouchableOpacity
            onPress={handleCancelEdit}
            style={styles.cancelButton}
          >
            <Text style={styles.cancelText}>Cancel Editing</Text>
          </TouchableOpacity>
        )}

        {/* Saved Mood Records */}
        <View style={styles.recordsHeading}>
          <View>
            <Text style={styles.recordsTitle}>Your Mood History</Text>
            <Text style={styles.recordsSubtitle}>
              Your saved mood records
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>{records.length}</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#0d3a30"
            style={styles.loader}
          />
        ) : records.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>💚</Text>
            <Text style={styles.emptyTitle}>No Mood Records Yet</Text>
            <Text style={styles.emptyText}>
              Save your first mood record to start tracking
              your emotional wellness.
            </Text>
          </View>
        ) : (
          records.map((record) => (
            <View key={record.id} style={styles.recordCard}>
              <View style={styles.recordEmojiContainer}>
                <Text style={styles.recordEmoji}>
                  {getMoodEmoji(record.mood)}
                </Text>
              </View>

              <View style={styles.recordInfo}>
                <Text style={styles.recordMood}>{record.mood}</Text>

                <Text style={styles.recordEnergy}>
                  Energy: {record.energyLevel}/10
                </Text>

                {record.note ? (
                  <Text style={styles.recordNote}>{record.note}</Text>
                ) : null}

                <Text style={styles.recordDate}>{record.date}</Text>

                <View style={styles.recordActions}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(record)}
                  >
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(record.id)}
                  >
                    <Text style={styles.actionText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}

        <Text style={styles.footerText}>
          Your feelings matter. Take care of yourself! 💚
        </Text>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF3ED',
  },

  backgroundImage: {
    opacity: 0.85,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  header: {
    backgroundColor: 'rgba(20, 75, 59, 0.88)',
    paddingTop: 55,
    paddingBottom: 30,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#D0E5D9',
    fontSize: 14,
    marginTop: 7,
  },

  card: {
  backgroundColor: 'rgba(255, 255, 255, 0.55)',
  marginHorizontal: 16,
  marginTop: 18,
  padding: 18,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.45)',
  elevation: 3,
  shadowColor: '#000000',
  shadowOpacity: 0.08,
  shadowRadius: 5,
  shadowOffset: { width: 0, height: 2 },
},

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#144B3B',
    marginBottom: 15,
  },

  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

 moodItem: {
  width: '31%',
  backgroundColor: 'rgba(255, 255, 255, 0.45)',
  borderRadius: 13,
  paddingVertical: 15,
  alignItems: 'center',
  marginBottom: 10,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.5)',
},

  selectedMood: {
    backgroundColor: '#D7F0E0',
    borderColor: '#0c4b3d',
    borderWidth: 2,
  },

  moodEmoji: {
    fontSize: 30,
  },

  moodName: {
    color: '#315D49',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },

  energyValue: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#186553',
    textAlign: 'center',
  },

  energyDescription: {
    fontSize: 13,
    color: '#1b231e',
    textAlign: 'center',
    marginTop: 3,
    marginBottom: 18,
  },

  energyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },

  energyButton: {
    width: 39,
    height: 39,
    borderRadius: 10,
    backgroundColor: '#F1F6F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedEnergy: {
    backgroundColor: '#168C70',
  },

  energyText: {
    color: '#214736',
    fontSize: 14,
    fontWeight: '600',
  },

  selectedEnergyText: {
    color: '#FFFFFF',
  },

  noteDescription: {
    color: '#111f17',
    fontSize: 13,
    marginBottom: 10,
  },
noteInput: {
  backgroundColor: 'rgba(255, 255, 255, 0.45)',
  borderRadius: 12,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.6)',
  padding: 13,
  minHeight: 110,
  fontSize: 14,
  color: '#112f20',
},
  characterCount: {
    textAlign: 'right',
    color: '#101a14',
    fontSize: 11,
    marginTop: 6,
  },

  saveButton: {
    backgroundColor: '#168C70',
    marginHorizontal: 16,
    marginTop: 22,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  cancelButton: {
    alignItems: 'center',
    marginTop: 13,
  },

  cancelText: {
    color: '#B94B4B',
    fontWeight: '600',
  },

  recordsHeading: {
    marginHorizontal: 18,
    marginTop: 28,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  recordsTitle: {
    color: '#8edbc5',
    fontSize: 19,
    fontWeight: 'bold',
  },

  recordsSubtitle: {
    color: '#e0eae4',
    fontSize: 12,
    marginTop: 4,
  },

  countBadge: {
    minWidth: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  countText: {
    color: '#168C70',
    fontWeight: 'bold',
  },

 recordCard: {
  backgroundColor: 'rgba(255, 255, 255, 0.55)',
  marginHorizontal: 16,
  marginBottom: 12,
  padding: 15,
  borderRadius: 16,
  flexDirection: 'row',
  alignItems: 'flex-start',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.45)',
  elevation: 3,
  shadowColor: '#000000',
  shadowOpacity: 0.07,
  shadowRadius: 5,
  shadowOffset: { width: 0, height: 2 },
},

  recordEmojiContainer: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#EAF5EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  recordEmoji: {
    fontSize: 27,
  },

  recordInfo: {
    flex: 1,
  },

  recordMood: {
    color: '#144B3B',
    fontSize: 16,
    fontWeight: 'bold',
  },

  recordEnergy: {
    color: '#0b3d31',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },

  recordNote: {
    color: '#16271e',
    fontSize: 12,
    marginTop: 7,
    lineHeight: 18,
  },

  recordDate: {
    color: '#131c17',
    fontSize: 11,
    marginTop: 6,
  },

  recordActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },

  editButton: {
    backgroundColor: '#168C70',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },

  deleteButton: {
    backgroundColor: '#B94B4B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },

  actionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },

  emptyCard: {
  backgroundColor: 'rgba(255, 255, 255, 0.55)',
  marginHorizontal: 16,
  padding: 25,
  borderRadius: 16,
  alignItems: 'center',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.45)',
  elevation: 2,
},

  emptyEmoji: {
    fontSize: 38,
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#144B3B',
    fontSize: 16,
    fontWeight: 'bold',
  },

  emptyText: {
    color: '#71877A',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  loader: {
    marginTop: 25,
  },

  footerText: {
    textAlign: 'center',
    color: '#52776A',
    fontSize: 11,
    marginTop: 20,
    marginBottom: 15,
  },
});
