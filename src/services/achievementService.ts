
import { getWaterRecords } from './waterService';
import { getExerciseRecords } from './exerciseService';
import { getSleepRecords } from './sleepService';
import { getMoodRecords } from './moodService';

// Achievement badge data structure
export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: string;
  currentProgress: number;
  target: number;
  unlocked: boolean;
  progressPercentage: number;
  reward: string;
}

// Distinct dates count kirima
const getUniqueDaysCount = (dates: string[]): number => {
  return new Set(
    dates.filter((date) => typeof date === 'string' && date.length > 0),
  ).size;
};

// Achievement data calculate kirima
export const getUserAchievements = async (
  userId: string,
): Promise<Achievement[]> => {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  // Existing Firestore records tika load kirima
  const [
    waterRecords,
    exerciseRecords,
    sleepRecords,
    moodRecords,
  ] = await Promise.all([
    getWaterRecords(userId),
    getExerciseRecords(userId),
    getSleepRecords(userId),
    getMoodRecords(userId),
  ]);

  // Each category eke unique activity days count kirima
  const waterDays = getUniqueDaysCount(
    waterRecords.map((record) => record.date),
  );

  const exerciseDays = getUniqueDaysCount(
    exerciseRecords.map((record) => record.date),
  );

  const sleepDays = getUniqueDaysCount(
    sleepRecords.map((record) => record.date),
  );

  const moodDays = getUniqueDaysCount(
    moodRecords.map((record) => record.date),
  );

  // Badge details
  const achievements: Achievement[] = [
    {
      id: 'hydration-starter',
      title: 'Hydration Starter',
      description: 'Save your first water record.',
      emoji: '💧',
      category: 'Water',
      currentProgress: Math.min(waterDays, 1),
      target: 1,
      unlocked: waterDays >= 1,
      progressPercentage: Math.min((waterDays / 1) * 100, 100),
      reward: 'First step towards better hydration!',
    },
    {
      id: 'hydration-hero',
      title: 'Hydration Hero',
      description: 'Save water records on 7 different days.',
      emoji: '🏆',
      category: 'Water',
      currentProgress: Math.min(waterDays, 7),
      target: 7,
      unlocked: waterDays >= 7,
      progressPercentage: Math.min((waterDays / 7) * 100, 100),
      reward: 'You are building a hydration habit!',
    },
    {
      id: 'active-beginner',
      title: 'Active Beginner',
      description: 'Save exercise records on 3 different days.',
      emoji: '🏃',
      category: 'Exercise',
      currentProgress: Math.min(exerciseDays, 3),
      target: 3,
      unlocked: exerciseDays >= 3,
      progressPercentage: Math.min((exerciseDays / 3) * 100, 100),
      reward: 'Keep moving and stay active!',
    },
    {
      id: 'sleep-champion',
      title: 'Sleep Champion',
      description: 'Save sleep records on 7 different days.',
      emoji: '🌙',
      category: 'Sleep',
      currentProgress: Math.min(sleepDays, 7),
      target: 7,
      unlocked: sleepDays >= 7,
      progressPercentage: Math.min((sleepDays / 7) * 100, 100),
      reward: 'You are building a consistent sleep routine!',
    },
    {
      id: 'mood-master',
      title: 'Mood Master',
      description: 'Save mood records on 7 different days.',
      emoji: '😊',
      category: 'Mood',
      currentProgress: Math.min(moodDays, 7),
      target: 7,
      unlocked: moodDays >= 7,
      progressPercentage: Math.min((moodDays / 7) * 100, 100),
      reward: 'Great job tracking your emotional wellness!',
    },
  ];

  return achievements;
};
