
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

// Sleep record data structure
export interface SleepRecord {
  id: string;
  userId: string;
  durationHours: number;
  durationMinutes: number;
  totalMinutes: number;
  date: string;
  createdAt: any;
}

const sleepCollection = collection(db, 'sleepRecords');

// Get current local date
const getLocalDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// ADD sleep record
export const addSleepRecord = async (
  userId: string,
  durationHours: number,
  durationMinutes: number,
  date: string = getLocalDate(),
) => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const totalMinutes = durationHours * 60 + durationMinutes;

  return await addDoc(sleepCollection, {
    userId,
    durationHours,
    durationMinutes,
    totalMinutes,
    date,
    createdAt: serverTimestamp(),
  });
};

// GET sleep records
export const getSleepRecords = async (
  userId: string,
): Promise<SleepRecord[]> => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const q = query(
    sleepCollection,
    where('userId', '==', userId),
  );

  const snapshot = await getDocs(q);

  const records = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as SleepRecord[];

  records.sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() ?? 0;
    const timeB = b.createdAt?.toMillis?.() ?? 0;

    return timeB - timeA;
  });

  return records;
};

// UPDATE sleep record
export const updateSleepRecord = async (
  recordId: string,
  durationHours: number,
  durationMinutes: number,
  date: string,
) => {
  const recordRef = doc(db, 'sleepRecords', recordId);

  const totalMinutes = durationHours * 60 + durationMinutes;

  await updateDoc(recordRef, {
    durationHours,
    durationMinutes,
    totalMinutes,
    date,
  });
};

// DELETE sleep record
export const deleteSleepRecord = async (recordId: string) => {
  const recordRef = doc(db, 'sleepRecords', recordId);

  await deleteDoc(recordRef);
};
