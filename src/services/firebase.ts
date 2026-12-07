
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// @ts-expect-error Firebase React Native export is missing from TypeScript declarations
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
// Keep your existing Firebase configuration here
const firebaseConfig = {
  apiKey: "AIzaSyDxn5erJClrMeXtZcqkLQYdnsvBP7T1PrE",
  authDomain: "vitaloop-98489.firebaseapp.com",
  projectId: "vitaloop-98489",
  storageBucket: "vitaloop-98489.firebasestorage.app",
  messagingSenderId: "1073732780524",
  appId: "1:1073732780524:web:3529f8f2f5e969d22680c9"
};
const app = initializeApp(firebaseConfig);

export const auth =
  Platform.OS === 'web'
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });

export const db = getFirestore(app);
