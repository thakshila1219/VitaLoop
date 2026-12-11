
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

// Mood record interface
export interface MoodRecord {
  id: string;
  userId: string;
  mood: string;
  energyLevel: number;
  note: string;
  date: string;
  createdAt: any;
}

const moodCollection = collection(db, 'moodRecords');

// Get today's local date
const getLocalDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// CREATE - Add mood record
export const addMoodRecord = async (
  userId: string,
  mood: string,
  energyLevel: number,
  note: string
) => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  return await addDoc(moodCollection, {
    userId,
    mood,
    energyLevel,
    note,
    date: getLocalDate(),
    createdAt: serverTimestamp(),
  });
};

// READ - Get user's mood records
export const getMoodRecords = async (
  userId: string
): Promise<MoodRecord[]> => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const q = query(
    moodCollection,
    where('userId', '==', userId)
  );

  const snapshot = await getDocs(q);

  const records = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as MoodRecord[];

  // Sort newest records first
  records.sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() ?? 0;
    const timeB = b.createdAt?.toMillis?.() ?? 0;

    return timeB - timeA;
  });

  return records;
};

// UPDATE - Update mood record
export const updateMoodRecord = async (
  recordId: string,
  mood: string,
  energyLevel: number,
  note: string
) => {
  const recordRef = doc(db, 'moodRecords', recordId);

  await updateDoc(recordRef, {
    mood,
    energyLevel,
    note,
  });
};

// DELETE - Delete mood record
export const deleteMoodRecord = async (
  recordId: string
) => {
  const recordRef = doc(db, 'moodRecords', recordId);

  await deleteDoc(recordRef);
};
