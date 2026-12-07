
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

  const loadRecords = async () => {
    if (!user?.uid) return;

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

  const today = getTodayDate();

  const todayRecords = records.filter(
    (record) => record.date === today,
  );

  const todayCalories = todayRecords.reduce(
    (total, record) => total + Number(record.calories || 0),
    0,
  );

  const resetForm = () => {
    setMealType('Breakfast');
    setFoodName('');
    setCalories('');
    setDate(getTodayDate());
    setEditingId(null);
  };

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

  const handleEdit = (record: MealRecord) => {
    setMealType(record.mealType);
    setFoodName(record.foodName);
    setCalories(String(record.calories));
    setDate(record.date);
    setEditingId(record.id);
  };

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
    <FlatList
      style={styles.container}
      data={records}
      keyExtractor={(item) => item.id}
      renderItem={renderRecord}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <Text style={styles.headerEmoji}>🥗</Text>
            <Text style={styles.heading}>Meals Tracker</Text>
            <Text style={styles.subtitle}>
              Eat healthy, stay healthy!
            </Text>
          </View>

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
              <Text style={styles.summaryEmoji}>🍎</Text>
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

          <View style={styles.formCard}>
            <View style={styles.formHeadingRow}>
              <Text style={styles.formEmoji}>
                {editingId ? '✏️' : '🍽️'}
              </Text>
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
              placeholderTextColor="#9BAAA3"
              value={foodName}
              onChangeText={setFoodName}
            />

            <Text style={styles.label}>Calories (kcal)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter calories"
              placeholderTextColor="#9BAAA3"
              keyboardType="number-pad"
              value={calories}
              onChangeText={setCalories}
            />

            <Text style={styles.label}>Meal Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9BAAA3"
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
                <Text style={styles.cancelText}>Cancel Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.listHeader}>
            <View>
              <Text style={styles.listTitle}>Meal History</Text>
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
              color="#168C70"
              style={styles.loader}
            />
          )}
        </View>
      }
      ListEmptyComponent={
        loading ? undefined : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyTitle}>No Meals Yet</Text>
            <Text style={styles.emptyText}>
              Add your first meal to start tracking your nutrition.
            </Text>
          </View>
        )
      }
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
    paddingBottom: 40,
  },
  header: {
    marginTop: 35,
    marginBottom: 22,
  },
  headerEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#203D35',
  },
  subtitle: {
    color: '#82928B',
    fontSize: 14,
    marginTop: 5,
  },
  summaryCard: {
    backgroundColor: '#168C70',
    padding: 21,
    borderRadius: 20,
    marginBottom: 22,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  summaryDescription: {
    color: '#D9F5EA',
    fontSize: 12,
    marginTop: 5,
  },
  summaryEmoji: {
    fontSize: 32,
  },
  summaryValue: {
    color: '#FFFFFF',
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
    backgroundColor: '#55A991',
    marginVertical: 17,
  },
  summaryBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summarySmallLabel: {
    color: '#D9F5EA',
    fontSize: 12,
  },
  summarySmallValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#203D35',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  formHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  formEmoji: {
    fontSize: 25,
    marginRight: 12,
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
    color: '#203D35',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#F5FAF7',
    borderWidth: 1,
    borderColor: '#DFECE5',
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
    backgroundColor: '#EAF4EF',
    borderWidth: 1,
    borderColor: '#EAF4EF',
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
    marginBottom: 15,
  },
  listTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#203D35',
  },
  listSubtitle: {
    color: '#82928B',
    fontSize: 12,
    marginTop: 4,
  },
  countBadge: {
    backgroundColor: '#DCEFE6',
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
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 13,
    elevation: 2,
    shadowColor: '#203D35',
    shadowOpacity: 0.05,
    shadowRadius: 5,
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
    backgroundColor: '#EAF5EF',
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
    color: '#82928B',
    marginTop: 5,
    fontSize: 11,
  },
  calorieBadge: {
    backgroundColor: '#FFF4E5',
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
    backgroundColor: '#EDF2EF',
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
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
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
    color: '#82928B',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  loader: {
    marginVertical: 15,
  },
});
