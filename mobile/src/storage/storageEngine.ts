/**
 * HUSS Offline-First Storage & State Store
 * In-memory ultra-fast cache with persistent adapter (compatible with MMKV, AsyncStorage, and Web LocalStorage)
 */

import type { UserProfile, HydrationState, GymSession, RunningSession, SwimmingSession, WeighInRecord } from '../core/types/index.ts';
import { HydrationEngine } from '../core/hydration/hydrationEngine.ts';

export interface StorageAdapter {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

/**
 * Universal in-memory fallback adapter
 */
class MemoryStorageAdapter implements StorageAdapter {
  private store: Map<string, string> = new Map();

  getItem(key: string): string | null {
    return this.store.get(key) || null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }
}

export class HussStore {
  private static instance: HussStore;
  private adapter: StorageAdapter;

  private user: UserProfile;
  private hydration: HydrationState;
  private weighIns: WeighInRecord[];
  private gymSessions: GymSession[];
  private runningSessions: RunningSession[];
  private swimmingSessions: SwimmingSession[];

  private constructor(adapter?: StorageAdapter) {
    this.adapter = adapter || new MemoryStorageAdapter();

    // Default User Baseline
    this.user = {
      id: 'usr_huss_athlete_1',
      name: 'Athlete',
      heightCm: 178,
      weightKg: 74.5,
      gender: 'male',
      birthYear: 1998,
      wakeTime: '07:00',
      sleepTime: '22:30',
      toneMode: 'coach',
      streakDays: 14,
      rank: 'Beast Mode Level 14',
      faceIdEnabled: true,
      createdAt: new Date().toISOString()
    };

    // Default Hydration State
    const baseTarget = HydrationEngine.calculateBaseTargetMl(this.user.weightKg);
    this.hydration = {
      baseTargetMl: baseTarget,
      workoutSurchargeMl: 0,
      weatherSurchargeMl: 0,
      totalTargetMl: baseTarget,
      consumedMl: 0,
      logs: [],
      lastDrinkTimestamp: null
    };

    this.weighIns = [
      { id: 'w1', date: '2026-11-20', weightKg: 75.8, bodyFatPct: 15.1 },
      { id: 'w2', date: '2026-11-23', weightKg: 75.2, bodyFatPct: 14.8 },
      { id: 'w3', date: '2026-11-26', weightKg: 74.8, bodyFatPct: 14.5 },
      { id: 'w4', date: '2026-11-29', weightKg: 74.5, bodyFatPct: 14.2 }
    ];

    this.gymSessions = [];
    this.runningSessions = [];
    this.swimmingSessions = [];
  }

  public static getInstance(adapter?: StorageAdapter): HussStore {
    if (!HussStore.instance) {
      HussStore.instance = new HussStore(adapter);
    }
    return HussStore.instance;
  }

  // User Profile
  public getUser(): UserProfile {
    return { ...this.user };
  }

  public updateUser(partial: Partial<UserProfile>): UserProfile {
    this.user = { ...this.user, ...partial };
    // Recalculate base hydration if weight changed
    if (partial.weightKg) {
      this.hydration.baseTargetMl = HydrationEngine.calculateBaseTargetMl(partial.weightKg);
      this.recalculateTotalHydration();
    }
    return this.getUser();
  }

  // Hydration Operations
  public getHydration(): HydrationState {
    return { ...this.hydration, logs: [...this.hydration.logs] };
  }

  public logWater(amountMl: number, source: any = 'manual'): HydrationState {
    this.hydration.consumedMl += amountMl;
    const now = new Date().toISOString();
    this.hydration.lastDrinkTimestamp = now;
    this.hydration.logs.push({
      id: `w_${Date.now()}`,
      amountMl,
      timestamp: now,
      source
    });
    return this.getHydration();
  }

  public addWorkoutSweatSurcharge(amountMl: number): HydrationState {
    this.hydration.workoutSurchargeMl += amountMl;
    this.recalculateTotalHydration();
    return this.getHydration();
  }

  public setWeatherSurcharge(amountMl: number): HydrationState {
    this.hydration.weatherSurchargeMl = amountMl;
    this.recalculateTotalHydration();
    return this.getHydration();
  }

  private recalculateTotalHydration(): void {
    this.hydration.totalTargetMl = HydrationEngine.computeTotalDynamicTargetMl(
      this.hydration.baseTargetMl,
      this.hydration.workoutSurchargeMl,
      this.hydration.weatherSurchargeMl
    );
  }

  // Workout Silos
  public recordGymSession(session: GymSession): void {
    this.gymSessions.push(session);
    this.addWorkoutSweatSurcharge(session.sweatLossMl);
  }

  public recordRunningSession(session: RunningSession): void {
    this.runningSessions.push(session);
    this.addWorkoutSweatSurcharge(session.sweatLossMl);
  }

  public recordSwimmingSession(session: SwimmingSession): void {
    this.swimmingSessions.push(session);
    this.addWorkoutSweatSurcharge(session.sweatLossMl);
  }

  public getGymSessions(): GymSession[] {
    return [...this.gymSessions];
  }

  public getRunningSessions(): RunningSession[] {
    return [...this.runningSessions];
  }

  public getSwimmingSessions(): SwimmingSession[] {
    return [...this.swimmingSessions];
  }

  public getWeighIns(): WeighInRecord[] {
    return [...this.weighIns];
  }

  public addWeighIn(record: WeighInRecord): void {
    this.weighIns.push(record);
    this.updateUser({ weightKg: record.weightKg });
  }
}
