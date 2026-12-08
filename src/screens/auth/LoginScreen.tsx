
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
  Platform,
  ScrollView,
  Image,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';

import Svg, { Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  // Handle user login
  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Missing Details',
        'Please enter your email and password.',
      );
      return;
    }

    try {
      setLoading(true);

      await login(email.trim(), password);

      Alert.alert('Success', 'Login successful!');
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.background}>

      {/* Background Image */}
      <Image
        source={{
          uri: 'https://i.pinimg.com/736x/ac/b8/6d/acb86d2332397b23239db70ab257f0be.jpg',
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

            {/* App Logo and Header */}
            <View style={styles.header}>

              <View style={styles.logoContainer}>
                <Ionicons
                  name="leaf"
                  size={32}
                  color="#FFFFFF"
                />
              </View>

              <Text style={styles.logo}>
                VitaLoop
              </Text>

              <Text style={styles.subtitle}>
                YOUR HEALTH, YOUR JOURNEY
              </Text>

              <Text style={styles.headerDescription}>
                A healthier life starts with you.
              </Text>

            </View>

            {/* Glass Login Card */}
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

              {/* Welcome Heading */}
              <Text style={styles.welcome}>
                Welcome Back
              </Text>

              <Text style={styles.description}>
                Sign in to continue your wellness journey.
              </Text>

              {/* Email Input */}
              <Text style={styles.label}>
                Email Address
              </Text>

              <View style={styles.inputContainer}>

                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#45DDB5"
                  style={styles.inputIcon}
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

              {/* Password Input */}
              <Text style={styles.label}>
                Password
              </Text>

              <View style={styles.inputContainer}>

                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color="#45DDB5"
                  style={styles.inputIcon}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#D5E5DD"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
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

              {/* Login Button */}
              <TouchableOpacity
                style={[
                  styles.loginButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >

                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <View style={styles.buttonContent}>
                    <Text style={styles.buttonText}>
                      Sign In
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={19}
                      color="#FFFFFF"
                    />
                  </View>
                )}

              </TouchableOpacity>

              {/* Register Section */}
              <View style={styles.footer}>

                <Text style={styles.footerText}>
                  Don't have an account?
                </Text>

                <TouchableOpacity
                  onPress={() => navigation.navigate('Register')}
                >
                  <Text style={styles.registerText}>
                    Register
                  </Text>
                </TouchableOpacity>

              </View>

            </View>

            {/* Bottom Message */}
            <View style={styles.bottomSection}>

              <View style={styles.bottomLine} />

              <Text style={styles.bottomText}>
                BREATHE  •  MOVE  •  LIVE WELL
              </Text>

              <Text style={styles.bottomSubText}>
                Your wellness journey begins here.
              </Text>

            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({

  background: {
    flex: 1,
    backgroundColor: '#144B3B',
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
    paddingVertical: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logoContainer: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.17)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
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
    color: '#D7F0DF',
    letterSpacing: 2.5,
    marginTop: 10,
  },

  headerDescription: {
    fontSize: 13,
    color: '#F0F7F1',
    marginTop: 7,
  },

  form: {
    backgroundColor: 'rgba(12, 48, 36, 0.38)',
    padding: 25,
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

  welcome: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    alignSelf: 'center',
    letterSpacing: 0.5,
  },

  description: {
    color: '#D5E9DE',
    marginTop: 9,
    marginBottom: 27,
    fontSize: 13,
    textAlign: 'center',
    alignSelf: 'center',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 9,
  },

  inputContainer: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 13,
    paddingHorizontal: 14,
    marginBottom: 21,
  },

  inputIcon: {
    marginRight: 11,
  },

  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#FFFFFF',
    paddingVertical: 0,
  },

  eyeButton: {
    padding: 5,
    marginLeft: 5,
  },

  loginButton: {
    height: 54,
    backgroundColor: '#168C70',
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    elevation: 4,
    shadowColor: '#168C70',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  disabledButton: {
    opacity: 0.65,
  },

  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    gap: 5,
  },

  footerText: {
    color: '#E0EEE6',
    fontSize: 13,
  },

  registerText: {
    color: '#65FFD0',
    fontWeight: 'bold',
    fontSize: 13,
  },

  bottomSection: {
    alignItems: 'center',
    marginTop: 27,
  },

  bottomLine: {
    width: 38,
    height: 2,
    backgroundColor: '#B9E4C9',
    borderRadius: 5,
    marginBottom: 12,
  },

  bottomText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },

  bottomSubText: {
    color: '#E1F0E4',
    fontSize: 11,
    marginTop: 7,
  },

});
