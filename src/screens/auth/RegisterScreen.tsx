
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Image,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';

import Svg, { Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function RegisterScreen({ navigation }: any) {
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [cardSize, setCardSize] = useState({
    width: 0,
    height: 0,
  });

  // Animated border
  const borderAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!cardSize.width || !cardSize.height) return;

    const perimeter = 2 * (cardSize.width + cardSize.height);

    borderAnimation.setValue(0);

    const animation = Animated.loop(
      Animated.timing(borderAnimation, {
        toValue: perimeter,
        duration: 3500,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, [cardSize, borderAnimation]);

  // Handle new user registration
  const handleRegister = async () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert('Missing Details', 'Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Weak Password',
        'Password must contain at least 6 characters.',
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await register(name.trim(), email.trim(), password);

      Alert.alert(
        'Success',
        'Your VitaLoop account has been created successfully!',
      );
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.background}>
      {/* Background Image */}
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/f9/cd/c3/f9cdc337dddba4df4a1b83b534eada3a.jpg',
        }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <StatusBar barStyle="light-content" />

      {/* Background Overlay */}
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* App Header */}
            <View style={styles.header}>
              <View style={styles.logoIcon}>
                <Ionicons
                  name="leaf"
                  size={30}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.logo}>VitaLoop</Text>

              <Text style={styles.subtitle}>
                START YOUR WELLNESS JOURNEY
              </Text>

              <Text style={styles.headerDescription}>
                A healthier lifestyle starts here.
              </Text>
            </View>

            {/* Glass Registration Card */}
            <View
              style={styles.form}
              onLayout={(event) => {
                const { width, height } = event.nativeEvent.layout;
                setCardSize({ width, height });
              }}
            >
              {/* Animated Glowing Border */}
              {cardSize.width > 0 && cardSize.height > 0 && (
                <Svg
                  width={cardSize.width}
                  height={cardSize.height}
                  viewBox={`0 0 ${cardSize.width} ${cardSize.height}`}
                 style={{
  position: 'absolute',
  top: 0,
  left: 0,
}}
                >
                  {/* Outer Glow */}
                  <AnimatedRect
                    x={2}
                    y={2}
                    width={cardSize.width - 4}
                    height={cardSize.height - 4}
                    rx={25}
                    fill="none"
                    stroke="#45FFD0"
                    strokeWidth={6}
                    opacity={0.35}
                    strokeDasharray={`${
                      (cardSize.width + cardSize.height) * 0.22
                    } ${
                      (cardSize.width + cardSize.height) * 0.78
                    }`}
                    strokeDashoffset={borderAnimation}
                  />

                  {/* Bright Moving Border */}
                  <AnimatedRect
                    x={2}
                    y={2}
                    width={cardSize.width - 4}
                    height={cardSize.height - 4}
                    rx={25}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeDasharray={`${
                      (cardSize.width + cardSize.height) * 0.22
                    } ${
                      (cardSize.width + cardSize.height) * 0.78
                    }`}
                    strokeDashoffset={borderAnimation}
                  />
                </Svg>
              )}

              <Text style={styles.title}> REGISTER PAGE</Text>

              <Text style={styles.description}>
                Join VitaLoop and take control of your wellness.
              </Text>

              {/* Full Name */}
              <Text style={styles.label}>Full Name</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color="#45DDB5"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#D5E5DD"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  autoCorrect={false}
                />
              </View>

              {/* Email */}
              <Text style={styles.label}>Email Address</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#45DDB5"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#D5E5DD"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Password */}
              <Text style={styles.label}>Password</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color="#45DDB5"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Create a password"
                  placeholderTextColor="#D5E5DD"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={
                      showPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={21}
                    color="#D5E5DD"
                  />
                </TouchableOpacity>
              </View>

              {/* Confirm Password */}
              <Text style={styles.label}>Confirm Password</Text>

              <View style={styles.inputContainer}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color="#45DDB5"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#D5E5DD"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  <Ionicons
                    name={
                      showConfirmPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={21}
                    color="#D5E5DD"
                  />
                </TouchableOpacity>
              </View>

              {/* Create Account Button */}
              <TouchableOpacity
                style={[
                  styles.registerButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>
                      Create Account
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={20}
                      color="#FFFFFF"
                    />
                  </>
                )}
              </TouchableOpacity>

              {/* Login Navigation */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  Already have an account?
                </Text>

                <TouchableOpacity
                  onPress={() => navigation.navigate('Login')}
                >
                  <Text style={styles.loginText}> Login</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bottom Text */}
            <Text style={styles.bottomText}>
              BREATHE • MOVE • LIVE WELL
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#203D35',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(12, 43, 32, 0.30)',
  },

  container: {
    flex: 1,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 25,
  },

  header: {
    alignItems: 'center',
    marginBottom: 22,
  },

  logoIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },

  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },

  subtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E1F0E4',
    letterSpacing: 2,
    marginTop: 10,
    textAlign: 'center',
  },

  headerDescription: {
    fontSize: 13,
    color: '#FFFFFF',
    marginTop: 7,
  },

 form: {
  backgroundColor: 'rgba(12, 48, 36, 0.38)',
  padding: 23,
  borderRadius: 25,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.28)',
  overflow: 'hidden',
  elevation: 12,
  shadowColor: '#45FFD0',
  shadowOpacity: 0.25,
  shadowRadius: 18,
  shadowOffset: {
    width: 0,
    height: 8,
  },
},

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 7,
  },

  description: {
    color: '#D5E9DE',
    marginBottom: 20,
    fontSize: 13,
    lineHeight: 19,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },

  inputContainer: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 13,
    paddingHorizontal: 13,
    marginBottom: 15,
  },

  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 11,
    fontSize: 14,
    color: '#FFFFFF',
  },

  registerButton: {
    height: 54,
    backgroundColor: '#168C70',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 7,
    elevation: 4,
  },

  disabledButton: {
    opacity: 0.7,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 21,
  },

  footerText: {
    color: '#E0EEE6',
    fontSize: 13,
  },

  loginText: {
    color: '#65FFD0',
    fontWeight: 'bold',
    fontSize: 14,
  },

  bottomText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 22,
  },
});
