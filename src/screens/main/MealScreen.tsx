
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
      <View style={styles.recordInfo}>
        <Text style={styles.recordType}>{item.mealType}</Text>
        <Text style={styles.recordFood}>{item.foodName}</Text>
        <Text style={styles.recordCalories}>
          {item.calories} kcal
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
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View>
          <Text style={styles.heading}>Meals Tracker 🍎</Text>
          <Text style={styles.subtitle}>
            Track your daily food and calories
          </Text>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Today's Calories</Text>
            <Text style={styles.summaryValue}>
              {todayCalories} kcal
            </Text>
            <Text style={styles.summaryDescription}>
              Total calories from today's meals
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingId ? 'Edit Meal' : 'Add New Meal'}
            </Text>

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
              placeholder="Enter food name"
              value={foodName}
              onChangeText={setFoodName}
            />

            <Text style={styles.label}>Calories (kcal)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter calories"
              keyboardType="number-pad"
              value={calories}
              onChangeText={setCalories}
            />

            <Text style={styles.label}>Meal Date (YYYY-MM-DD)</Text>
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
                  {editingId ? 'Update Meal' : 'Add Meal'}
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

          <Text style={styles.listTitle}>Meal History</Text>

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
            No meals yet. Add your first meal!
          </Text>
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
  summaryDescription: {
    color: '#D9F5EA',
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
  mealTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mealTypeButton: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 10,
    backgroundColor: '#E4F1EC',
  },
  selectedMealType: {
    backgroundColor: '#168C70',
  },
  mealTypeText: {
    color: '#203D35',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedMealTypeText: {
    color: '#FFFFFF',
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
  recordType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#168C70',
  },
  recordFood: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203D35',
    marginTop: 4,
  },
  recordCalories: {
    color: '#168C70',
    fontWeight: '600',
    marginTop: 4,
  },
  recordDate: {
    color: '#82928B',
    marginTop: 5,
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 8,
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
