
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
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

import {
  addWaterRecord,
  getWaterRecords,
  updateWaterRecord,
  deleteWaterRecord,
  WaterRecord,
} from '../../services/waterService';

const DAILY_GOAL = 2000;

// Get today's date using the phone's local timezone
const getTodayDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function WaterScreen() {
  const { user } = useAuth();

  const [amount, setAmount] = useState('');
  const [records, setRecords] = useState<WaterRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);

  const today = getTodayDate();

  // READ - Load water records from Firestore
  const loadRecords = async () => {
    if (!user) {
      setRecords([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getWaterRecords(user.uid);

      setRecords(data);

      console.log('Water Records Loaded:', data);
    } catch (error: any) {
      console.error('Water Load Error:', error);

      Alert.alert(
        'Load Error',
        error.message || 'Unable to load water records.'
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

  // Calculate total water intake
  const totalWater = todayRecords.reduce(
    (total, record) => total + Number(record.amountMl || 0),
    0
  );

  // Calculate daily goal progress
  const progress = Math.min(totalWater / DAILY_GOAL, 1);

  // CREATE / UPDATE - Save water record
  const handleSave = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please log in again.');
      return;
    }

    const amountValue = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(amountValue) ||
      amountValue <= 0
    ) {
      Alert.alert(
        'Invalid Amount',
        'Please enter a valid water amount.'
      );
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateWaterRecord(editingId, amountValue);

        Alert.alert('Success', 'Water record updated successfully.');
      } else {
        await addWaterRecord(user.uid, amountValue);

        Alert.alert('Success', 'Water record added successfully.');
      }

      setAmount('');
      setEditingId(null);

      await loadRecords();
    } catch (error: any) {
      console.error('Water Save Error:', error);

      Alert.alert(
        'Save Error',
        error.message || 'Unable to save water record.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Select a record for editing
  const handleEdit = (record: WaterRecord) => {
    setAmount(String(record.amountMl));
    setEditingId(record.id);
  };

  // DELETE - Remove water record
  const handleDelete = (recordId: string) => {
    Alert.alert(
      'Delete Record',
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
              await deleteWaterRecord(recordId);

              await loadRecords();

              Alert.alert(
                'Success',
                'Water record deleted successfully.'
              );
            } catch (error: any) {
              console.error('Water Delete Error:', error);

              Alert.alert(
                'Delete Error',
                error.message || 'Unable to delete record.'
              );
            }
          },
        },
      ]
    );
  };

  // Render each water record
  const renderRecord = ({ item }: { item: WaterRecord }) => (
    <View style={styles.recordCard}>
      <View>
        <Text style={styles.recordAmount}>
          {item.amountMl} ml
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
      <Text style={styles.title}>Water Tracker</Text>

      <Text style={styles.subtitle}>
        Stay hydrated and take care of your health.
      </Text>

      {/* Daily Water Progress */}
      <View style={styles.progressCard}>
        <Text style={styles.cardTitle}>
          Today's Water Intake
        </Text>

        <Text style={styles.totalAmount}>
          {totalWater} ml
        </Text>

        <Text style={styles.goalText}>
          Daily Goal: {DAILY_GOAL} ml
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

      {/* Add Water Form */}
      <View style={styles.inputCard}>
        <Text style={styles.cardTitle}>
          {editingId ? 'Edit Water Intake' : 'Add Water Intake'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter amount in ml"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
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
                ? 'Update Record'
                : 'Add Water'}
          </Text>
        </TouchableOpacity>

        {editingId && (
          <TouchableOpacity
            onPress={() => {
              setEditingId(null);
              setAmount('');
            }}
          >
            <Text style={styles.cancelText}>
              Cancel Editing
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Today's Water Records */}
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
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No water records added today.
            </Text>
          }
          contentContainerStyle={styles.listContent}
        />
      )}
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
    marginBottom: 12,
  },

  totalAmount: {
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

  recordAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#168C70',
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
  },

  listContent: {
    paddingBottom: 30,
  },
});
