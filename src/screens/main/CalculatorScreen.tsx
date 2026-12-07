
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

const CalculatorScreen = () => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [activity, setActivity] = useState('Moderate');
  const [bmi, setBmi] = useState<number | null>(null);
  const [calories, setCalories] = useState<number | null>(null);
  const [category, setCategory] = useState('');

  const activityLevels: Record<string, number> = {
    Sedentary: 1.2,
    Light: 1.375,
    Moderate: 1.55,
    Active: 1.725,
    'Very Active': 1.9,
  };

  const calculateResults = () => {
    const heightValue = Number(height);
    const weightValue = Number(weight);
    const ageValue = Number(age);

    if (
      !height ||
      !weight ||
      !age ||
      heightValue <= 0 ||
      weightValue <= 0 ||
      ageValue <= 0 ||
      !Number.isFinite(heightValue) ||
      !Number.isFinite(weightValue) ||
      !Number.isFinite(ageValue)
    ) {
      alert('Please enter valid height, weight and age.');
      return;
    }

    const heightInMeters = heightValue / 100;

    // Calculate Body Mass Index (BMI)
    const bmiValue = weightValue / (heightInMeters * heightInMeters);

    setBmi(Number(bmiValue.toFixed(1)));

    // Identify BMI category
    if (bmiValue < 18.5) {
      setCategory('Underweight');
    } else if (bmiValue < 25) {
      setCategory('Normal weight');
    } else if (bmiValue < 30) {
      setCategory('Overweight');
    } else {
      setCategory('Obese');
    }

    // Calculate Basal Metabolic Rate (BMR)
    const bmr =
      gender === 'Male'
        ? 10 * weightValue + 6.25 * heightValue - 5 * ageValue + 5
        : 10 * weightValue + 6.25 * heightValue - 5 * ageValue - 161;

    // Calculate estimated daily calories
    const dailyCalories = bmr * activityLevels[activity];

    setCalories(Math.round(dailyCalories));
  };

  const resetCalculator = () => {
    setHeight('');
    setWeight('');
    setAge('');
    setGender('Female');
    setActivity('Moderate');
    setBmi(null);
    setCalories(null);
    setCategory('');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Health Calculator</Text>
      <Text style={styles.subtitle}>
        Calculate your BMI and daily calorie needs
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal Details</Text>

        <Text style={styles.label}>Height (cm)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter height"
          keyboardType="decimal-pad"
          value={height}
          onChangeText={setHeight}
        />

        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter weight"
          keyboardType="decimal-pad"
          value={weight}
          onChangeText={setWeight}
        />

        <Text style={styles.label}>Age (years)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter age"
          keyboardType="number-pad"
          value={age}
          onChangeText={setAge}
        />

        <Text style={styles.label}>Gender</Text>
        <View style={styles.optionRow}>
          {(['Male', 'Female'] as const).map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.optionButton,
                gender === item && styles.selectedOption,
              ]}
              onPress={() => setGender(item)}
            >
              <Text
                style={[
                  styles.optionText,
                  gender === item && styles.selectedOptionText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Activity Level</Text>
        <View style={styles.activityContainer}>
          {Object.keys(activityLevels).map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.activityButton,
                activity === item && styles.selectedOption,
              ]}
              onPress={() => setActivity(item)}
            >
              <Text
                style={[
                  styles.optionText,
                  activity === item && styles.selectedOptionText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.calculateButton}
          onPress={calculateResults}
        >
          <Text style={styles.calculateButtonText}>Calculate</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetCalculator}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {bmi !== null && calories !== null && (
        <View style={styles.resultCard}>
          <Text style={styles.sectionTitle}>Your Results</Text>

          <Text style={styles.resultLabel}>Body Mass Index (BMI)</Text>
          <Text style={styles.resultValue}>{bmi}</Text>
          <Text style={styles.category}>{category}</Text>

          <View style={styles.divider} />

          <Text style={styles.resultLabel}>
            Estimated Daily Calories
          </Text>
          <Text style={styles.calorieValue}>
            {calories.toLocaleString()} kcal
          </Text>

          <Text style={styles.note}>
            This is an estimated daily calorie requirement based on
            your personal details and activity level.
          </Text>
        </View>
      )}

      <Text style={styles.disclaimer}>
        Note: These results are estimates for general information only.
        BMI and calorie calculations are not medical diagnoses.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8F6',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#173D32',
  },
  subtitle: {
    fontSize: 14,
    color: '#718078',
    marginTop: 6,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#173D32',
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#344A40',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DCE6E0',
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    backgroundColor: '#FAFCFB',
  },
  optionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionButton: {
    flex: 1,
    padding: 13,
    borderWidth: 1,
    borderColor: '#DCE6E0',
    borderRadius: 10,
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#DDF3E8',
    borderColor: '#299B69',
  },
  optionText: {
    color: '#40564B',
    fontWeight: '600',
  },
  selectedOptionText: {
    color: '#167347',
  },
  activityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activityButton: {
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#DCE6E0',
    borderRadius: 10,
  },
  calculateButton: {
    backgroundColor: '#239B69',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },
  calculateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 5,
  },
  resetButtonText: {
    color: '#60756A',
    fontWeight: '600',
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginTop: 20,
    elevation: 3,
  },
  resultLabel: {
    fontSize: 14,
    color: '#718078',
    textAlign: 'center',
  },
  resultValue: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#239B69',
    textAlign: 'center',
    marginTop: 5,
  },
  category: {
    fontSize: 16,
    fontWeight: '600',
    color: '#344A40',
    textAlign: 'center',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5ECE8',
    marginVertical: 20,
  },
  calorieValue: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#239B69',
    textAlign: 'center',
    marginTop: 8,
  },
  note: {
    color: '#718078',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
  },
  disclaimer: {
    fontSize: 12,
    color: '#829087',
    textAlign: 'center',
    marginTop: 18,
    lineHeight: 18,
  },
});

export default CalculatorScreen;
