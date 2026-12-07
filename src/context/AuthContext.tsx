
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';

import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

import { auth, db } from '../services/firebase';

// Authentication context එකට අවශ්‍ය data සහ functions

interface AuthContextType {
  user: User | null;
  loading: boolean;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  login: (email: string, password: string) => Promise<void>;

  logout: () => Promise<void>;
}


// Context එක නිර්මාණය කිරීම
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// AuthProvider එකේ props
interface AuthProviderProps {
  children: ReactNode;
}

// Application එකේ authentication manage කිරීම
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Register new user
  const register = async (
  name: string,
  email: string,
  password: string
) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  await setDoc(doc(db, 'users', userCredential.user.uid), {
    uid: userCredential.user.uid,
    name: name,
    email: userCredential.user.email,
    createdAt: serverTimestamp(),
  });
};

  // Login existing user
  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  // Logout current user
  const logout = async () => {
    await signOut(auth);
  };

  // Firebase authentication state එක නිරීක්ෂණය කිරීම
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Components සහ screens වලින් context එක භාවිතා කිරීම
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
