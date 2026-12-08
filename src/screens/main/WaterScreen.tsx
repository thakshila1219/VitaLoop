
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
  Image,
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

  // Load water records from Firestore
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
        error.message || 'Unable to load water records.',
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
    (record) => record.date === today,
  );

  // Calculate total water intake
  const totalWater = todayRecords.reduce(
    (total, record) => total + Number(record.amountMl || 0),
    0,
  );

  // Calculate daily goal progress
  const progress = Math.min(totalWater / DAILY_GOAL, 1);
  const remainingWater = Math.max(DAILY_GOAL - totalWater, 0);

  // Add or update water record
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
        'Please enter a valid water amount.',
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
        error.message || 'Unable to save water record.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Select record for editing
  const handleEdit = (record: WaterRecord) => {
    setAmount(String(record.amountMl));
    setEditingId(record.id);
  };

  // Delete water record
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
                'Water record deleted successfully.',
              );
            } catch (error: any) {
              console.error('Water Delete Error:', error);

              Alert.alert(
                'Delete Error',
                error.message || 'Unable to delete record.',
              );
            }
          },
        },
      ],
    );
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setAmount('');
  };

  // Render each water record
  const renderRecord = ({ item }: { item: WaterRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordLeft}>
        <View style={styles.recordIcon}>
          <Text style={styles.recordEmoji}>💧</Text>
        </View>

        <View>
          <Text style={styles.recordAmount}>
            {item.amountMl} ml
          </Text>

          <Text style={styles.recordDate}>
            {item.date}
          </Text>
        </View>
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
      {/* Water Background Image */}
      <Image
        source={{
          uri: 'https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?w=1200',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* Background Overlay */}
      <View style={styles.backgroundOverlay} />

      <FlatList
        data={loading ? [] : todayRecords}
        keyExtractor={(item) => item.id}
        renderItem={renderRecord}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerLabel}>
                VITALOOP WELLNESS
              </Text>

              <Text style={styles.title}>
                Water Tracker 💧
              </Text>

              <Text style={styles.subtitle}>
                Stay hydrated and take care of your health.
              </Text>
            </View>

            {/* Daily Water Progress */}
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <View>
                  <Text style={styles.cardLabel}>
                    DAILY HYDRATION
                  </Text>

                  <Text style={styles.cardTitle}>
                    Today's Water Intake
                  </Text>
                </View>

                <View style={styles.waterIcon}>
                  <Text style={styles.waterEmoji}>💧</Text>
                </View>
              </View>

              <View style={styles.amountRow}>
                <Text style={styles.totalAmount}>
                  {totalWater.toLocaleString()}
                </Text>

                <Text style={styles.mlText}>ml</Text>
              </View>

              <Text style={styles.goalText}>
                Daily Goal: {DAILY_GOAL.toLocaleString()} ml
              </Text>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress * 100}%` },
                  ]}
                />
              </View>

              <View style={styles.progressFooter}>
                <Text style={styles.progressText}>
                  {Math.round(progress * 100)}% Completed
                </Text>

                <Text style={styles.remainingText}>
                  {remainingWater > 0
                    ? `${remainingWater.toLocaleString()} ml left`
                    : 'Goal achieved! 🎉'}
                </Text>
              </View>
            </View>

            {/* Add Water Form */}
            <View style={styles.inputCard}>
              <Text style={styles.cardTitle}>
                {editingId ? 'Edit Water Intake' : 'Add Water Intake'}
              </Text>

              <Text style={styles.inputLabel}>
                Water Amount (ml)
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter amount in ml"
                placeholderTextColor="#829A96"
                keyboardType="decimal-pad"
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
                      : '+ Add Water'}
                </Text>
              </TouchableOpacity>

              {editingId && (
                <TouchableOpacity
                  onPress={cancelEditing}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelText}>
                    Cancel Editing
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Records Section */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Today's Records
                </Text>

                <Text style={styles.sectionSubtitle}>
                  Your daily hydration history
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countText}>
                  {todayRecords.length}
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
          </>
        }
        ListEmptyComponent={
          loading ? undefined : (
            <Text style={styles.emptyText}>
              No water records yet.
            </Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DCEFEF',
  },

  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 39, 25, 0.28)',
  },

  listContent: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: 'rgba(22, 140, 112, 0.90)',
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerLabel: {
    color: '#D4F5E9',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 10,
  },

  subtitle: {
    color: '#E0F7F0',
    fontSize: 13,
    marginTop: 7,
  },

  progressCard: {
    backgroundColor: 'rgba(222, 243, 239, 0.88)',
    marginHorizontal: 20,
    marginTop: 22,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
    elevation: 3,
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 7,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardLabel: {
    fontSize: 10,
    color: '#168C70',
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#263B35',
    marginTop: 7,
    marginBottom: 12,
  },

  waterIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: 'rgba(191, 230, 230, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  waterEmoji: {
    fontSize: 25,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 15,
  },

  totalAmount: {
    fontSize: 39,
    fontWeight: 'bold',
    color: '#168C70',
  },

  mlText: {
    fontSize: 16,
    color: '#668A82',
    marginLeft: 7,
  },

  goalText: {
    color: '#668A82',
    fontSize: 13,
    marginTop: 3,
  },

  progressBackground: {
    height: 11,
    backgroundColor: '#D2E9E2',
    borderRadius: 10,
    marginTop: 20,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#239B83',
    borderRadius: 10,
  },

  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },

  progressText: {
    color: '#168C70',
    fontWeight: 'bold',
    fontSize: 12,
  },

  remainingText: {
    color: '#668A82',
    fontSize: 11,
    fontWeight: '600',
  },

  inputCard: {
    backgroundColor: 'rgba(231, 246, 239, 0.88)',
    marginHorizontal: 20,
    marginTop: 18,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
    elevation: 2,
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },

  inputLabel: {
    fontSize: 13,
    color: '#526F67',
    fontWeight: '600',
    marginBottom: 9,
  },

  input: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderWidth: 1,
    borderColor: '#C9E4DA',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#263B35',
  },

  addButton: {
    backgroundColor: '#168C70',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },

  disabledButton: {
    opacity: 0.6,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 5,
  },

  cancelText: {
    color: '#D9534F',
    fontWeight: '600',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#203D35',
  },

  sectionSubtitle: {
    fontSize: 12,
    color: '#54756C',
    marginTop: 5,
  },

  countBadge: {
    backgroundColor: 'rgba(205, 239, 225, 0.90)',
    minWidth: 35,
    height: 35,
    paddingHorizontal: 8,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countText: {
    color: '#168C70',
    fontWeight: 'bold',
  },

  recordCard: {
    backgroundColor: 'rgba(225, 243, 237, 0.90)',
    marginHorizontal: 20,
    marginBottom: 11,
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#173D32',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },

  recordLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  recordIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: 'rgba(190, 228, 229, 0.90)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  recordEmoji: {
    fontSize: 21,
  },

  recordAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#168C70',
  },

  recordDate: {
    fontSize: 11,
    color: '#668A82',
    marginTop: 5,
  },

  actions: {
    flexDirection: 'row',
    gap: 7,
  },

  editButton: {
    backgroundColor: '#168C70',
    paddingVertical: 9,
    paddingHorizontal: 12,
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

  emptyText: {
    color: '#365F55',
    fontSize: 13,
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 16,
    backgroundColor: 'rgba(225, 243, 237, 0.90)',
    textAlign: 'center',
    overflow: 'hidden',
  },

  loader: {
    marginVertical: 25,
  },
});
