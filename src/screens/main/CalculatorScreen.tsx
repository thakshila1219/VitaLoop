
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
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
    const bmiValue = weightValue / (heightInMeters * heightInMeters);

    setBmi(Number(bmiValue.toFixed(1)));

    if (bmiValue < 18.5) {
      setCategory('Underweight');
    } else if (bmiValue < 25) {
      setCategory('Normal weight');
    } else if (bmiValue < 30) {
      setCategory('Overweight');
    } else {
      setCategory('Obese');
    }

    const bmr =
      gender === 'Male'
        ? 10 * weightValue + 6.25 * heightValue - 5 * ageValue + 5
        : 10 * weightValue + 6.25 * heightValue - 5 * ageValue - 161;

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
    <View style={styles.container}>
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/e0/db/35/e0db35b72a2d9d2f2ddb3700c19d15f0.jpg',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <View style={styles.backgroundOverlay} />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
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
            placeholderTextColor="#84968B"
          />

          <Text style={styles.label}>Weight (kg)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter weight"
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
            placeholderTextColor="#84968B"
          />

          <Text style={styles.label}>Age (years)</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter age"
            keyboardType="number-pad"
            value={age}
            onChangeText={setAge}
            placeholderTextColor="#84968B"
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

            <Text style={styles.resultLabel}>
              Body Mass Index (BMI)
            </Text>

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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#244A36',
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 45, 30, 0.42)',
  },
  content: {
    padding: 20,
    paddingTop: 25,
    paddingBottom: 40,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#E2F2E7',
    marginTop: 7,
    marginBottom: 22,
  },
  card: {
    backgroundColor: 'rgba(226, 243, 231, 0.88)',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#173D32',
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#344A40',
    marginBottom: 8,
    marginTop: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: '#C6DCD0',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#203D32',
    backgroundColor: 'rgba(255,255,255,0.88)',
  },
  optionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionButton: {
    flex: 1,
    padding: 13,
    borderWidth: 1,
    borderColor: '#C6DCD0',
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  selectedOption: {
    backgroundColor: '#BCE6D0',
    borderColor: '#299B69',
    borderWidth: 1.5,
  },
  optionText: {
    color: '#40564B',
    fontWeight: '600',
  },
  selectedOptionText: {
    color: '#126B43',
    fontWeight: 'bold',
  },
  activityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  activityButton: {
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#C6DCD0',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  calculateButton: {
    backgroundColor: '#208A5D',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 27,
    elevation: 3,
  },
  calculateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    padding: 13,
    alignItems: 'center',
    marginTop: 5,
  },
  resetButtonText: {
    color: '#476457',
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: 'rgba(235, 249, 240, 0.94)',
    padding: 22,
    borderRadius: 20,
    marginTop: 20,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#D4EBDD',
  },
  resultLabel: {
    fontSize: 14,
    color: '#60796B',
    textAlign: 'center',
  },
  resultValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#208A5D',
    textAlign: 'center',
    marginTop: 7,
  },
  category: {
    fontSize: 16,
    fontWeight: '700',
    color: '#344A40',
    textAlign: 'center',
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#C9DDD0',
    marginVertical: 22,
  },
  calorieValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#208A5D',
    textAlign: 'center',
    marginTop: 9,
  },
  note: {
    color: '#718078',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 13,
    lineHeight: 19,
  },
  disclaimer: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 19,
    paddingHorizontal: 8,
  },
});

export default CalculatorScreen;
