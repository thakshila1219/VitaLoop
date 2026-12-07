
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

// Exercise record interface
export interface ExerciseRecord {
  id: string;
  userId: string;
  activityName: string;
  durationMinutes: number;
  date: string;
  createdAt: any;
}

const exerciseCollection = collection(db, 'exerciseRecords');

// Get today's local date
const getLocalDate = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// CREATE - Add exercise record
export const addExerciseRecord = async (
  userId: string,
  activityName: string,
  durationMinutes: number
) => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  return await addDoc(exerciseCollection, {
    userId,
    activityName,
    durationMinutes,
    date: getLocalDate(),
    createdAt: serverTimestamp(),
  });
};

// READ - Get user's exercise records
export const getExerciseRecords = async (
  userId: string
): Promise<ExerciseRecord[]> => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const q = query(
    exerciseCollection,
    where('userId', '==', userId)
  );

  const snapshot = await getDocs(q);

  const records = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as ExerciseRecord[];

  // Sort newest records first
  records.sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() ?? 0;
    const timeB = b.createdAt?.toMillis?.() ?? 0;

    return timeB - timeA;
  });

  return records;
};

// UPDATE - Update exercise record
export const updateExerciseRecord = async (
  recordId: string,
  activityName: string,
  durationMinutes: number
) => {
  const recordRef = doc(db, 'exerciseRecords', recordId);

  await updateDoc(recordRef, {
    activityName,
    durationMinutes,
  });
};

// DELETE - Delete exercise record
export const deleteExerciseRecord = async (
  recordId: string
) => {
  const recordRef = doc(db, 'exerciseRecords', recordId);

  await deleteDoc(recordRef);
};
