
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
  addMealRecord,
  getMealRecords,
  updateMealRecord,
  deleteMealRecord,
  MealRecord,
} from '../../services/mealService';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

const MEAL_EMOJIS: Record<string, string> = {
  Breakfast: '🌅',
  Lunch: '☀️',
  Dinner: '🌙',
  Snacks: '🍎',
};

const getTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function MealScreen() {
  const { user } = useAuth();

  const [records, setRecords] = useState<MealRecord[]>([]);
  const [mealType, setMealType] = useState('Breakfast');
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load meal records
  const loadRecords = async () => {
    if (!user?.uid) {
      setRecords([]);
      return;
    }

    try {
      setLoading(true);
      const data = await getMealRecords(user.uid);
      setRecords(data);
    } catch (error) {
      console.error('Meal loading error:', error);
      Alert.alert('Error', 'Unable to load meal records.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [user?.uid]),
  );

  // Calculate today's calories
  const today = getTodayDate();

  const todayRecords = records.filter(
    (record) => record.date === today,
  );

  const todayCalories = todayRecords.reduce(
    (total, record) => total + Number(record.calories || 0),
    0,
  );

  // Reset form
  const resetForm = () => {
    setMealType('Breakfast');
    setFoodName('');
    setCalories('');
    setDate(getTodayDate());
    setEditingId(null);
  };

  // Add or update meal
  const handleSave = async () => {
    if (!user?.uid) {
      Alert.alert('Error', 'Please login again.');
      return;
    }

    const trimmedFoodName = foodName.trim();
    const calorieValue = Number(calories);

    if (!mealType || !trimmedFoodName || !calories.trim()) {
      Alert.alert('Validation', 'Please fill all fields.');
      return;
    }

    if (
      !Number.isFinite(calorieValue) ||
      !Number.isInteger(calorieValue) ||
      calorieValue <= 0 ||
      calorieValue > 10000
    ) {
      Alert.alert(
        'Invalid Calories',
        'Enter a valid calorie amount between 1 and 10000.',
      );
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert('Invalid Date', 'Use YYYY-MM-DD format.');
      return;
    }

    const parsedDate = new Date(`${date}T00:00:00`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.getFullYear() !== Number(date.slice(0, 4)) ||
      parsedDate.getMonth() + 1 !== Number(date.slice(5, 7)) ||
      parsedDate.getDate() !== Number(date.slice(8, 10))
    ) {
      Alert.alert('Invalid Date', 'Please enter a valid calendar date.');
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateMealRecord(
          editingId,
          mealType,
          trimmedFoodName,
          calorieValue,
          date,
        );

        Alert.alert('Success', 'Meal record updated successfully.');
      } else {
        await addMealRecord(
          user.uid,
          mealType,
          trimmedFoodName,
          calorieValue,
          date,
        );

        Alert.alert('Success', 'Meal record added successfully.');
      }

      resetForm();
      await loadRecords();
    } catch (error) {
      console.error('Meal save error:', error);
      Alert.alert('Error', 'Unable to save meal record.');
    } finally {
      setSaving(false);
    }
  };

  // Select meal for editing
  const handleEdit = (record: MealRecord) => {
    setMealType(record.mealType);
    setFoodName(record.foodName);
    setCalories(String(record.calories));
    setDate(record.date);
    setEditingId(record.id);
  };

  // Delete meal
  const handleDelete = (recordId: string) => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to delete this meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMealRecord(recordId);
              await loadRecords();
              Alert.alert('Success', 'Meal deleted successfully.');
            } catch (error) {
              console.error('Meal delete error:', error);
              Alert.alert('Error', 'Unable to delete meal.');
            }
          },
        },
      ],
    );
  };

  // Render meal record
  const renderRecord = ({ item }: { item: MealRecord }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordTopRow}>
        <View style={styles.mealIconContainer}>
          <Text style={styles.mealEmoji}>
            {MEAL_EMOJIS[item.mealType] || '🍽️'}
          </Text>
        </View>

        <View style={styles.recordInfo}>
          <Text style={styles.recordType}>{item.mealType}</Text>
          <Text style={styles.recordFood}>{item.foodName}</Text>
          <Text style={styles.recordDate}>📅 {item.date}</Text>
        </View>

        <View style={styles.calorieBadge}>
          <Text style={styles.recordCalories}>
            {item.calories}
          </Text>
          <Text style={styles.calorieUnit}>kcal</Text>
        </View>
      </View>

      <View style={styles.recordDivider} />

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(item)}
        >
          <Text style={styles.actionText}>✏️ Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.actionText}>🗑 Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Healthy Food Background */}
      <Image
        source={{
          uri: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      {/* Background Overlay */}
      <View style={styles.backgroundOverlay} />

      <FlatList
        style={styles.list}
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={renderRecord}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"

        ListHeaderComponent={
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.headerSmall}>
                  HEALTHY EATING
                </Text>

                <Text style={styles.heading}>
                  Meals Tracker
                </Text>

                <Text style={styles.subtitle}>
                  Eat healthy, stay healthy!
                </Text>
              </View>

              <View style={styles.headerIcon}>
                <Text style={styles.headerEmoji}>🥗</Text>
              </View>
            </View>

            {/* Daily Calorie Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View>
                  <Text style={styles.summaryTitle}>
                    Today's Calories
                  </Text>

                  <Text style={styles.summaryDescription}>
                    Your daily food intake
                  </Text>
                </View>

                <View style={styles.summaryEmojiContainer}>
                  <Text style={styles.summaryEmoji}>🍎</Text>
                </View>
              </View>

              <Text style={styles.summaryValue}>
                {todayCalories.toLocaleString()}
                <Text style={styles.summaryUnit}> kcal</Text>
              </Text>

              <View style={styles.summaryDivider} />

              <View style={styles.summaryBottom}>
                <View>
                  <Text style={styles.summarySmallLabel}>
                    Meals Today
                  </Text>

                  <Text style={styles.summarySmallValue}>
                    {todayRecords.length}
                  </Text>
                </View>

                <View>
                  <Text style={styles.summarySmallLabel}>
                    Total Calories
                  </Text>

                  <Text style={styles.summarySmallValue}>
                    {todayCalories.toLocaleString()} kcal
                  </Text>
                </View>
              </View>
            </View>

            {/* Add Meal Form */}
            <View style={styles.formCard}>
              <View style={styles.formHeadingRow}>
                <View style={styles.formIconContainer}>
                  <Text style={styles.formEmoji}>
                    {editingId ? '✏️' : '🍽️'}
                  </Text>
                </View>

                <View>
                  <Text style={styles.formTitle}>
                    {editingId ? 'Edit Meal' : 'Add New Meal'}
                  </Text>

                  <Text style={styles.formSubtitle}>
                    Record your food details
                  </Text>
                </View>
              </View>

              <Text style={styles.label}>Meal Type</Text>

              <View style={styles.mealTypes}>
                {MEAL_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.mealTypeButton,
                      mealType === type && styles.selectedMealType,
                    ]}
                    onPress={() => setMealType(type)}
                  >
                    <Text style={styles.mealTypeEmoji}>
                      {MEAL_EMOJIS[type]}
                    </Text>

                    <Text
                      style={[
                        styles.mealTypeText,
                        mealType === type && styles.selectedMealTypeText,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Food Name</Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. Rice and Chicken"
                placeholderTextColor="#82968B"
                value={foodName}
                onChangeText={setFoodName}
              />

              <Text style={styles.label}>Calories (kcal)</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter calories"
                placeholderTextColor="#82968B"
                keyboardType="number-pad"
                value={calories}
                onChangeText={setCalories}
              />

              <Text style={styles.label}>Meal Date</Text>

              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#82968B"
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
                    {editingId ? '✓  Update Meal' : '+  Add Meal'}
                  </Text>
                )}
              </TouchableOpacity>

              {editingId && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={resetForm}
                >
                  <Text style={styles.cancelText}>
                    Cancel Edit
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Meal History Heading */}
            <View style={styles.listHeader}>
              <View>
                <Text style={styles.listTitle}>
                  Meal History
                </Text>

                <Text style={styles.listSubtitle}>
                  Your recorded meals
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
                color="#FFFFFF"
                style={styles.loader}
              />
            )}
          </View>
        }

        ListEmptyComponent={
          loading ? undefined : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>🍽️</Text>

              <Text style={styles.emptyTitle}>
                No Meals Yet
              </Text>

              <Text style={styles.emptyText}>
                Add your first meal to start tracking your nutrition.
              </Text>
            </View>
          )
        }

        ListFooterComponent={
          <Text style={styles.footerText}>
            Healthy food, healthy body, happy life! 💚
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#243D30',
  },

  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(18, 42, 29, 0.38)',
  },

  list: {
    flex: 1,
  },

  content: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: 'rgba(20, 91, 66, 0.88)',
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerSmall: {
    color: '#D4F2E7',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },

  subtitle: {
    color: '#E1F5ED',
    fontSize: 13,
    marginTop: 6,
  },

  headerIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: 'rgba(235, 248, 239, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerEmoji: {
    fontSize: 34,
  },

  summaryCard: {
    backgroundColor: 'rgba(222, 243, 231, 0.92)',
    padding: 21,
    borderRadius: 22,
    marginHorizontal: 18,
    marginTop: 20,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  summaryTitle: {
    color: '#245343',
    fontSize: 17,
    fontWeight: 'bold',
  },

  summaryDescription: {
    color: '#718B7D',
    fontSize: 12,
    marginTop: 5,
  },

  summaryEmojiContainer: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryEmoji: {
    fontSize: 30,
  },

  summaryValue: {
    color: '#16765E',
    fontSize: 35,
    fontWeight: 'bold',
    marginTop: 17,
  },

  summaryUnit: {
    fontSize: 17,
    fontWeight: '500',
  },

  summaryDivider: {
    height: 1,
    backgroundColor: '#BBDCCB',
    marginVertical: 17,
  },

  summaryBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  summarySmallLabel: {
    color: '#718B7D',
    fontSize: 12,
  },

  summarySmallValue: {
    color: '#245343',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },

  formCard: {
    backgroundColor: 'rgba(248, 253, 249, 0.93)',
    padding: 20,
    borderRadius: 22,
    marginHorizontal: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  formHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  formIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#DDF1E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  formEmoji: {
    fontSize: 25,
  },

  formTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#203D35',
  },

  formSubtitle: {
    fontSize: 12,
    color: '#82928B',
    marginTop: 3,
  },

  label: {
    color: '#29483B',
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 8,
    marginTop: 14,
  },

  input: {
    backgroundColor: 'rgba(226, 243, 234, 0.8)',
    borderWidth: 1,
    borderColor: '#CDE3D5',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#203D35',
  },

  mealTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  mealTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: '#E4F1E9',
    borderWidth: 1,
    borderColor: '#D6E9DD',
  },

  selectedMealType: {
    backgroundColor: '#168C70',
    borderColor: '#168C70',
  },

  mealTypeEmoji: {
    fontSize: 13,
    marginRight: 5,
  },

  mealTypeText: {
    color: '#426357',
    fontSize: 12,
    fontWeight: '600',
  },

  selectedMealTypeText: {
    color: '#FFFFFF',
  },

  saveButton: {
    backgroundColor: '#168C70',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 23,
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.65,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  cancelButton: {
    padding: 13,
    alignItems: 'center',
    marginTop: 4,
  },

  cancelText: {
    color: '#168C70',
    fontWeight: 'bold',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 15,
  },

  listTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  listSubtitle: {
    color: '#E0F0E7',
    fontSize: 12,
    marginTop: 4,
  },

  countBadge: {
    backgroundColor: 'rgba(222, 243, 231, 0.95)',
    minWidth: 35,
    height: 35,
    paddingHorizontal: 8,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },

  countText: {
    color: '#168C70',
    fontWeight: 'bold',
    fontSize: 14,
  },

  recordCard: {
    backgroundColor: 'rgba(235, 247, 239, 0.94)',
    padding: 16,
    borderRadius: 17,
    marginHorizontal: 18,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  recordTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  mealIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#DCEFE4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  mealEmoji: {
    fontSize: 23,
  },

  recordInfo: {
    flex: 1,
  },

  recordType: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#168C70',
    textTransform: 'uppercase',
  },

  recordFood: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203D35',
    marginTop: 4,
  },

  recordDate: {
    color: '#71877A',
    marginTop: 5,
    fontSize: 11,
  },

  calorieBadge: {
    backgroundColor: 'rgba(255, 244, 229, 0.95)',
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 11,
    alignItems: 'center',
    marginLeft: 5,
  },

  recordCalories: {
    color: '#D98225',
    fontWeight: 'bold',
    fontSize: 16,
  },

  calorieUnit: {
    color: '#B8874B',
    fontSize: 10,
    marginTop: 2,
  },

  recordDivider: {
    height: 1,
    backgroundColor: '#DCEAE1',
    marginVertical: 13,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 9,
  },

  editButton: {
    backgroundColor: '#168C70',
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 9,
  },

  deleteButton: {
    backgroundColor: '#D9534F',
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 9,
  },

  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  emptyContainer: {
    backgroundColor: 'rgba(235, 247, 239, 0.94)',
    borderRadius: 17,
    padding: 25,
    alignItems: 'center',
    marginHorizontal: 18,
    marginTop: 5,
  },

  emptyEmoji: {
    fontSize: 38,
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#203D35',
    fontSize: 17,
    fontWeight: 'bold',
  },

  emptyText: {
    color: '#71877A',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },

  loader: {
    marginVertical: 15,
  },

  footerText: {
    textAlign: 'center',
    color: '#F0F8F3',
    fontSize: 11,
    marginTop: 15,
    marginBottom: 15,
  },
});
