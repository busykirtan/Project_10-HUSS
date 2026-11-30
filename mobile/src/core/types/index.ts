/**
 * HUSS Core Domain Types & Interfaces
 * Master definitions for sport silos, dynamic hydration, physical stats & nutrition
 */

export type Gender = 'male' | 'female' | 'other';
export type ToneMode = 'coach' | 'zen' | 'drill_sergeant' | 'friendly' | 'minimalist';
export type ShieldType = 'none' | 'planned_rest' | 'sick';

export interface UserProfile {
  id: string;
  name: string;
  heightCm: number;
  weightKg: number;
  gender: Gender;
  birthYear: number;
  wakeTime: string; // HH:mm
  sleepTime: string; // HH:mm
  toneMode: ToneMode;
  streakDays: number;
  rank: string;
  faceIdEnabled: boolean;
  createdAt: string;
}

// ----------------------------------------------------
// HYDRATION TYPES
// ----------------------------------------------------
export interface HydrationLog {
  id: string;
  amountMl: number;
  timestamp: string; // ISO string
  source: 'quick_glass_250' | 'quick_bottle_500' | 'quick_shaker_750' | 'manual' | 'notification_action';
}

export interface HydrationState {
  baseTargetMl: number;
  workoutSurchargeMl: number;
  weatherSurchargeMl: number;
  totalTargetMl: number;
  consumedMl: number;
  logs: HydrationLog[];
  lastDrinkTimestamp: string | null;
}

export interface HydrationRecommendation {
  deficitMl: number;
  recommendedNextDrinkMl: number;
  urgency: 'optimal' | 'moderate' | 'high' | 'post_workout_urgent';
  vocalMessage: string;
}

// ----------------------------------------------------
// WORKOUT & SPORT SILOS
// ----------------------------------------------------
export type SportCategory = 
  | 'gym_strength' 
  | 'outdoor_running' 
  | 'swimming' 
  | 'badminton' 
  | 'football' 
  | 'tennis' 
  | 'cycling' 
  | 'hiit';

// Gym Strength Types
export interface TemplateExercise {
  id: string;
  exerciseName: string;
  targetSets: number;
  targetReps: number;
  targetWeightKg: number;
  restSeconds: number;
  orderIndex: number;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  category: 'gym_strength';
  exercises: TemplateExercise[];
  notes?: string;
}

export interface LoggedGymSet {
  setNumber: number;
  exerciseName: string;
  weightKg: number;
  repsCompleted: number;
  rpe: number; // 1-10
  isPR?: boolean;
  completedAt: string;
}

export interface GymSession {
  id: string;
  templateId?: string;
  routineTitle: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds: number;
  totalVolumeKg: number;
  sets: LoggedGymSet[];
  perceivedRpe?: number;
  sweatLossMl: number;
}

// Running Types
export interface GeoCoordinate {
  latitude: number;
  longitude: number;
  altitudeMeters?: number;
  timestamp: number;
  speedMps?: number;
}

export interface KilometerSplit {
  kmNumber: number;
  durationSeconds: number;
  paceSecPerKm: number;
}

export interface RunningSplit {
  kmIndex: number;
  splitTimeSeconds: number;
  paceString: string;
  elevationGainM: number;
}

export interface RunningSession {
  id: string;
  startedAt?: string;
  endedAt?: string;
  startTime?: string;
  endTime?: string;
  durationSeconds: number;
  distanceMeters: number;
  avgPaceSecPerKm: number;
  bestPaceSecPerKm?: number;
  avgCadenceSpm?: number;
  cadenceSpm?: number;
  avgHeartRate?: number;
  elevationGainMeters?: number;
  routeCoordinates?: GeoCoordinate[];
  splits: KilometerSplit[] | RunningSplit[];
  isAutoPaused?: boolean;
  sweatLossMl: number;
}

// Swimming Types
export type SwimmingStroke = 'freestyle' | 'breaststroke' | 'backstroke' | 'butterfly' | 'mixed';
export type SwimInputMode = 'poolside_tap' | 'post_swim_log';

export interface SwimmingSession {
  id: string;
  mode?: SwimInputMode;
  poolLengthMeters?: number; // usually 25 or 50
  poolLengthM?: number;
  lapsCompleted: number;
  totalDistanceMeters?: number;
  totalDistanceM?: number;
  durationSeconds: number;
  strokeType: SwimmingStroke;
  swolfScore?: number;
  avgSwolf?: number;
  pacePer100mSec?: number;
  sweatLossMl: number;
  completedAt?: string;
  startTime?: string;
  endTime?: string;
}

// Court & Field Sports Types
export interface SportSession {
  id: string;
  sportType: 'badminton' | 'football' | 'tennis' | 'cycling' | 'hiit';
  durationMinutes: number;
  intensityLevel: 'moderate' | 'high' | 'intense';
  estimatedCalories: number;
  sweatLossMl: number;
  completedAt: string;
}

// ----------------------------------------------------
// PHYSICAL STATS & RECOVERY
// ----------------------------------------------------
export interface WeighInRecord {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct?: number;
  muscleMassKg?: number;
  waistCm?: number;
  chestCm?: number;
}

export interface FitnessAnalytics {
  currentWeightKg: number;
  smoothed7DayWeightKg: number;
  weightDelta30DaysKg: number;
  estimatedOneRepMax: Record<string, number>; // exerciseName -> 1RM (kg)
  best5kPaceSecPerKm: number;
  avgSwolfScore: number;
  streakDays: number;
  shieldActive: boolean;
  shieldType: ShieldType;
}

// ----------------------------------------------------
// NUTRITION & FOOD
// ----------------------------------------------------
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pre_workout' | 'post_workout';

export interface MealLogItem {
  id: string;
  timestamp: string;
  mealType: MealType;
  foodName?: string;
  name?: string;
  quantityDescription?: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface DailyNutritionTarget {
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
}
