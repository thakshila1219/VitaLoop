
import { Timestamp } from 'firebase/firestore';

export interface WaterRecord {
  id: string;
  userId: string;
  amountMl: number;
  date: string;
  createdAt: Timestamp;
}
