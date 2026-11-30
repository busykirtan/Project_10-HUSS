/**
 * HUSS Gym Strength & Workout Engine
 * Calculations for 1-Rep Max (1RM), Volume Tonnage, Rest Timers, and Personal Records (PRs)
 */

import type { LoggedGymSet, GymSession } from '../types/index.ts';
import { HydrationEngine } from '../hydration/hydrationEngine.ts';

export class GymEngine {
  /**
   * Computes estimated 1-Rep Max (1RM) using the standard Epley/Brzycki formula.
   * Formula: 1RM = Weight * (1 + Reps / 30) for Reps > 1; Weight if Reps == 1.
   */
  public static calculateEstimatedOneRepMax(weightKg: number, reps: number): number {
    if (weightKg <= 0 || reps <= 0) return 0;
    if (reps === 1) return weightKg;
    // Epley Formula
    const estimated = weightKg * (1 + reps / 30);
    return Math.round(estimated * 10) / 10; // rounded to 1 decimal
  }

  /**
   * Computes total session tonnage volume = Sum(Weight * Reps).
   */
  public static calculateSessionVolumeKg(sets: LoggedGymSet[]): number {
    return sets.reduce((acc, set) => acc + (set.weightKg * set.repsCompleted), 0);
  }

  /**
   * Checks whether a logged set constitutes a Personal Record (PR) against historical 1RM.
   */
  public static isPersonalRecord(weightKg: number, reps: number, previousBest1RM: number = 0): boolean {
    const current1RM = this.calculateEstimatedOneRepMax(weightKg, reps);
    return current1RM > previousBest1RM;
  }

  /**
   * Finalizes a gym session: computes total volume, duration, sweat loss and PR flags.
   */
  public static finalizeSession(
    sessionId: string,
    routineTitle: string,
    startedAt: string,
    endedAt: string,
    sets: LoggedGymSet[],
    perceivedRpe: number = 8
  ): GymSession {
    const start = new Date(startedAt).getTime();
    const end = new Date(endedAt).getTime();
    const durationSeconds = Math.max(0, Math.round((end - start) / 1000));
    const totalVolumeKg = this.calculateSessionVolumeKg(sets);
    const sweatLossMl = HydrationEngine.calculateGymSweatLossMl(durationSeconds, totalVolumeKg);

    return {
      id: sessionId,
      routineTitle,
      startedAt,
      endedAt,
      durationSeconds,
      totalVolumeKg,
      sets,
      perceivedRpe,
      sweatLossMl
    };
  }
}

/**
 * Interactive Rest Countdown Timer State Machine
 */
export class RestTimerController {
  private totalSeconds: number;
  private remainingSeconds: number;
  private isRunning: boolean;

  constructor(initialSeconds: number = 90) {
    this.totalSeconds = initialSeconds;
    this.remainingSeconds = initialSeconds;
    this.isRunning = false;
  }

  public start(): void {
    this.isRunning = true;
  }

  public pause(): void {
    this.isRunning = false;
  }

  public tick(): boolean {
    if (!this.isRunning) return false;
    if (this.remainingSeconds > 0) {
      this.remainingSeconds--;
      return this.remainingSeconds === 0; // returns true when timer completes
    }
    this.isRunning = false;
    return false;
  }

  public addSeconds(seconds: number = 30): void {
    this.remainingSeconds += seconds;
    this.totalSeconds += seconds;
  }

  public skip(): void {
    this.remainingSeconds = 0;
    this.isRunning = false;
  }

  public reset(seconds?: number): void {
    if (seconds !== undefined) this.totalSeconds = seconds;
    this.remainingSeconds = this.totalSeconds;
    this.isRunning = false;
  }

  public getFormattedTime(): string {
    const m = Math.floor(this.remainingSeconds / 60);
    const s = this.remainingSeconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  public getRemainingSeconds(): number {
    return this.remainingSeconds;
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }
}
