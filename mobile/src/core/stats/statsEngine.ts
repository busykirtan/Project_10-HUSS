/**
 * HUSS Physical Stats, Recomposition & Streak Recovery Engine
 * 7-Day Moving Average Weight Smoothing, BMI, Strength Velocity,
 * and Smart Rest/Sickness Shield streak preservation.
 */

import type { WeighInRecord, ShieldType } from '../types/index.ts';

export class StatsEngine {
  /**
   * Computes Body Mass Index (BMI).
   */
  public static calculateBmi(weightKg: number, heightCm: number): number {
    if (weightKg <= 0 || heightCm <= 0) return 0;
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    return Math.round(bmi * 10) / 10;
  }

  /**
   * Calculates 7-day Simple Moving Average (SMA) of morning weight entries.
   * Smooths out daily glycogen and water-weight fluctuations.
   */
  public static calculate7DaySmoothedWeightKg(records: WeighInRecord[]): number {
    if (records.length === 0) return 0;
    // Sort chronologically ascending
    const sorted = [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    // Take the last 7 entries (or fewer if less than 7 available)
    const window = sorted.slice(-7);
    const sum = window.reduce((acc, r) => acc + r.weightKg, 0);
    return Math.round((sum / window.length) * 10) / 10;
  }

  /**
   * Computes weight change delta over a specified days window.
   */
  public static calculateWeightDeltaKg(records: WeighInRecord[], windowDays: number = 30): number {
    if (records.length < 2) return 0;
    const sorted = [...records].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = sorted[sorted.length - 1];
    
    // Find record closest to (latest.date - windowDays)
    const targetTime = new Date(latest.date).getTime() - (windowDays * 24 * 60 * 60 * 1000);
    let baseline = sorted[0];
    for (const r of sorted) {
      if (new Date(r.date).getTime() >= targetTime) {
        baseline = r;
        break;
      }
    }

    const delta = latest.weightKg - baseline.weightKg;
    return Math.round(delta * 10) / 10;
  }

  /**
   * Evaluates active streak with Rest Day / Sickness Shield protection.
   * A planned rest day or sick day protected by the shield NEVER breaks the active streak.
   */
  public static evaluateStreak(
    activeWorkoutDates: string[], // YYYY-MM-DD
    shieldedDates: string[],      // YYYY-MM-DD
    currentDateStr: string        // YYYY-MM-DD
  ): { streakDays: number; isShieldActiveToday: boolean } {
    const validDates = new Set([...activeWorkoutDates, ...shieldedDates]);
    const isShieldActiveToday = shieldedDates.includes(currentDateStr);

    let streak = 0;
    let checkDate = new Date(currentDateStr);

    // If today is not logged and not shielded, allow checking from yesterday
    const todayStr = checkDate.toISOString().split('T')[0];
    if (!validDates.has(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (validDates.has(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return {
      streakDays: streak,
      isShieldActiveToday
    };
  }

  /**
   * Computes composite HUSS Progress Score out of 100 with optional object parameter
   */
  public static computeCompositeProgressScore(params?: {
    workoutAdherencePct?: number;
    hydrationTargetAchievedDays?: number;
    activeStreakDays?: number;
    prHitThisWeek?: boolean;
  }): number {
    const workouts = params?.workoutAdherencePct ? Math.round((params.workoutAdherencePct / 100) * 4) : 4;
    const hydrPct = params?.hydrationTargetAchievedDays ? Math.round((params.hydrationTargetAchievedDays / 7) * 100) : 85;
    const streak = params?.activeStreakDays ?? 14;
    const base = this.calculateProgressScore(workouts, hydrPct, streak);
    return Math.min(100, params?.prHitThisWeek ? base + 4 : base);
  }

  /**
   * Computes composite HUSS Progress Score out of 100.
   */
  public static calculateProgressScore(
    weeklyWorkoutsCount: number,
    weeklyHydrationCompliancePct: number,
    streakDays: number
  ): number {
    // 40 pts for workout frequency (target: 4-5 days)
    const workoutScore = Math.min(40, (weeklyWorkoutsCount / 4) * 40);
    // 35 pts for hydration compliance
    const hydrationScore = Math.min(35, (weeklyHydrationCompliancePct / 100) * 35);
    // 25 pts for streak consistency (scaled up to 14 days)
    const streakScore = Math.min(25, (streakDays / 14) * 25);

    return Math.round(workoutScore + hydrationScore + streakScore);
  }
}
