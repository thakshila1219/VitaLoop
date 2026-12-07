
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from './firebase';

// Meal record structure
export interface MealRecord {
  id: string;
  userId: string;
  mealType: string;
  foodName: string;
  calories: number;
  date: string;
  createdAt: any;
}

const mealCollection = collection(db, 'mealRecords');

// Get local date
const getLocalDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// ADD meal record
export const addMealRecord = async (
  userId: string,
  mealType: string,
  foodName: string,
  calories: number,
  date: string = getLocalDate(),
) => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  return await addDoc(mealCollection, {
    userId,
    mealType,
    foodName,
    calories,
    date,
    createdAt: serverTimestamp(),
  });
};

// GET meal records
export const getMealRecords = async (
  userId: string,
): Promise<MealRecord[]> => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const q = query(
    mealCollection,
    where('userId', '==', userId),
  );

  const snapshot = await getDocs(q);

  const records = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as MealRecord[];

  records.sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() ?? 0;
    const timeB = b.createdAt?.toMillis?.() ?? 0;

    return timeB - timeA;
  });

  return records;
};

// UPDATE meal record
export const updateMealRecord = async (
  recordId: string,
  mealType: string,
  foodName: string,
  calories: number,
  date: string,
) => {
  const recordRef = doc(db, 'mealRecords', recordId);

  await updateDoc(recordRef, {
    mealType,
    foodName,
    calories,
    date,
  });
};

// DELETE meal record
export const deleteMealRecord = async (recordId: string) => {
  const recordRef = doc(db, 'mealRecords', recordId);

  await deleteDoc(recordRef);
};
