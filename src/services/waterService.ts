
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from './firebase';

const waterCollection = collection(db, 'waterRecords');

// CREATE - Add a water record
export const addWaterRecord = async (
  userId: string,
  amountMl: number
) => {
  return await addDoc(waterCollection, {
    userId,
    amountMl,
    date: new Date().toISOString().split('T')[0],
    createdAt: serverTimestamp(),
  });
};

// READ - Get water records of a user
export const getWaterRecords = async (userId: string) => {
  const q = query(
    waterCollection,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
};

// UPDATE - Update a water record
export const updateWaterRecord = async (
  recordId: string,
  amountMl: number
) => {
  const recordRef = doc(db, 'waterRecords', recordId);

  await updateDoc(recordRef, {
    amountMl,
  });
};

// DELETE - Delete a water record
export const deleteWaterRecord = async (recordId: string) => {
  const recordRef = doc(db, 'waterRecords', recordId);

  await deleteDoc(recordRef);
};
