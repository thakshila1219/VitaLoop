
import React, { useState } from 'react';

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
} from 'react-native';

import { useAuth } from '../../context/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
    uri: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200',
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
          >
            {/* App Header */}
            <View style={styles.header}>
              <Text style={styles.logo}>VitaLoop</Text>

              <View style={styles.logoLine} />

              <Text style={styles.subtitle}>
                YOUR HEALTH, YOUR JOURNEY
              </Text>

              <Text style={styles.headerDescription}>
                Small steps towards a healthier you.
              </Text>
            </View>

            {/* Login Form */}
            <View style={styles.form}>
              <Text style={styles.welcome}>
                Welcome Back!
              </Text>

              <Text style={styles.description}>
                Login to continue your wellness journey.
              </Text>

              {/* Email */}
              <Text style={styles.label}>
                Email Address
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#91A39A"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              {/* Password */}
              <Text style={styles.label}>
                Password
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#91A39A"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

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
                  <Text style={styles.buttonText}>
                    Login to VitaLoop →
                  </Text>
                )}
              </TouchableOpacity>

              {/* Register Navigation */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  Don't have an account?
                </Text>

                <TouchableOpacity
                  onPress={() => navigation.navigate('Register')}
                >
                  <Text style={styles.registerText}>
                    {' '}Register
                  </Text>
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
    backgroundColor: 'rgba(12, 43, 32, 0.55)',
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
    marginBottom: 32,
  },

  logo: {
    fontSize: 43,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 1.5,
  },

  logoLine: {
    width: 55,
    height: 3,
    backgroundColor: '#B9E4C9',
    borderRadius: 5,
    marginTop: 10,
  },

  subtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D7F0DF',
    letterSpacing: 3,
    marginTop: 14,
  },

  headerDescription: {
    fontSize: 14,
    color: '#F0F7F1',
    marginTop: 8,
  },

  form: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: 25,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 8,
    },
  },

  welcome: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#203D35',
    marginBottom: 8,
  },

  description: {
    color: '#82938A',
    marginBottom: 28,
    fontSize: 14,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#344F45',
    marginBottom: 9,
  },

  input: {
    height: 54,
    backgroundColor: '#F3F8F4',
    borderWidth: 1,
    borderColor: '#DFEAE1',
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 21,
    fontSize: 15,
    color: '#203D35',
  },

  loginButton: {
    height: 56,
    backgroundColor: '#168C70',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    elevation: 4,
  },

  disabledButton: {
    opacity: 0.7,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 26,
  },

  footerText: {
    color: '#82938A',
    fontSize: 14,
  },

  registerText: {
    color: '#168C70',
    fontWeight: 'bold',
    fontSize: 14,
  },

  bottomText: {
    color: '#E1F0E4',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 28,
  },
});
