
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

  // Calculate BMI and daily calorie requirements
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

  // Reset calculator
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
      {/* Background Image */}
     <Image
  source={{
    uri: 'https://i.pinimg.com/736x/35/3e/06/353e0601c1b89b3f060cbd390d7051cf.jpg',
  }}
  style={StyleSheet.absoluteFill}
  resizeMode="cover"
/>

      {/* Light Green Background Overlay */}
      <View style={styles.backgroundOverlay} />

      <ScrollView
  style={styles.scrollContainer}
  contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSmall}>
              HEALTH & WELLNESS
            </Text>

            <Text style={styles.title}>
              Health Calculator
            </Text>

            <Text style={styles.subtitle}>
              Calculate your BMI and daily calorie needs
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>🧮</Text>
          </View>
        </View>

        {/* Personal Details Card */}
        <View style={styles.card}>
          <View style={styles.cardHeadingRow}>
            <View style={styles.cardIcon}>
              <Text style={styles.cardEmoji}>👤</Text>
            </View>

            <View>
              <Text style={styles.sectionTitle}>
                Personal Details
              </Text>

              <Text style={styles.cardSubtitle}>
                Enter your information
              </Text>
            </View>
          </View>

          <Text style={styles.label}>Height (cm)</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter height"
            keyboardType="decimal-pad"
            value={height}
            onChangeText={setHeight}
            placeholderTextColor="#82968B"
          />

          <Text style={styles.label}>Weight (kg)</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter weight"
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
            placeholderTextColor="#82968B"
          />

          <Text style={styles.label}>Age (years)</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter age"
            keyboardType="number-pad"
            value={age}
            onChangeText={setAge}
            placeholderTextColor="#82968B"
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

          {/* Calculate Button */}
          <TouchableOpacity
            style={styles.calculateButton}
            onPress={calculateResults}
          >
            <Text style={styles.calculateButtonText}>
              Calculate
            </Text>
          </TouchableOpacity>

          {/* Reset Button */}
          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetCalculator}
          >
            <Text style={styles.resetButtonText}>
              Reset
            </Text>
          </TouchableOpacity>
        </View>

        {/* Calculation Results */}
        {bmi !== null && calories !== null && (
          <View style={styles.resultCard}>
            <View style={styles.cardHeadingRow}>
              <View style={styles.cardIcon}>
                <Text style={styles.cardEmoji}>📊</Text>
              </View>

              <View>
                <Text style={styles.sectionTitle}>
                  Your Results
                </Text>

                <Text style={styles.cardSubtitle}>
                  Your calculated health information
                </Text>
              </View>
            </View>

            <Text style={styles.resultLabel}>
              Body Mass Index (BMI)
            </Text>

            <Text style={styles.resultValue}>
              {bmi}
            </Text>

            <View style={styles.categoryBadge}>
              <Text style={styles.category}>
                {category}
              </Text>
            </View>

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

        {/* Disclaimer */}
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
  backgroundColor: 'transparent',
},

  backgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(35, 95, 55, 0.18)',
  },

  content: {
  paddingBottom: 40,
},

scrollContainer: {
  flex: 1,
  backgroundColor: 'transparent',
},
  // Dark Green Header
  header: {
    backgroundColor: 'rgba(20, 75, 59, 0.92)',
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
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

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },

  subtitle: {
    fontSize: 13,
    color: '#E1F5ED',
    marginTop: 6,
  },

  headerIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerEmoji: {
    fontSize: 32,
  },

  // Translucent White Personal Details Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    padding: 20,
    borderRadius: 22,
    marginHorizontal: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.13,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  cardHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: 'rgba(221,241,229,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  cardEmoji: {
    fontSize: 25,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#203D35',
  },

  cardSubtitle: {
    fontSize: 12,
    color: '#82928B',
    marginTop: 3,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#29483B',
    marginBottom: 8,
    marginTop: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.22)',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#203D35',
    backgroundColor: 'rgba(226,243,234,0.75)',
  },

  optionRow: {
    flexDirection: 'row',
    gap: 12,
  },

  optionButton: {
    flex: 1,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(22,140,112,0.18)',
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(226,243,234,0.85)',
  },

  selectedOption: {
    backgroundColor: '#168C70',
    borderColor: '#168C70',
    borderWidth: 1.5,
  },

  optionText: {
    color: '#426357',
    fontWeight: '600',
  },

  selectedOptionText: {
    color: '#FFFFFF',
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
    borderColor: 'rgba(22,140,112,0.18)',
    borderRadius: 12,
    backgroundColor: 'rgba(226,243,234,0.85)',
  },

  // Emerald Green Calculate Button
  calculateButton: {
    backgroundColor: '#168C70',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 27,
    elevation: 3,
    shadowColor: '#168C70',
    shadowOpacity: 0.22,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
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
    color: '#168C70',
    fontWeight: '700',
  },

  // Translucent White Results Card
  resultCard: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    padding: 22,
    borderRadius: 20,
    marginHorizontal: 18,
    marginTop: 20,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.85)',
    shadowColor: '#000',
    shadowOpacity: 0.13,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  resultLabel: {
    fontSize: 14,
    color: '#718B7D',
    textAlign: 'center',
  },

  resultValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#168C70',
    textAlign: 'center',
    marginTop: 7,
  },

  categoryBadge: {
    backgroundColor: 'rgba(221,241,229,0.9)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 8,
  },

  category: {
    fontSize: 14,
    fontWeight: '700',
    color: '#245343',
    textAlign: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: 'rgba(22,118,94,0.18)',
    marginVertical: 22,
  },

  calorieValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#168C70',
    textAlign: 'center',
    marginTop: 9,
  },

  note: {
    color: '#718B7D',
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
    paddingHorizontal: 22,
  },
});

export default CalculatorScreen;
