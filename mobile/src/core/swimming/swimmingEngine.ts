/**
 * HUSS Swimming Engine (Phone-Only Dual Mode)
 * Poolside Giant Tap HUD logic, Post-Swim Logger, SWOLF Hydrodynamic Efficiency,
 * and Water-Splash capacitive touch rejection filtering.
 */

import type { SwimmingSession, SwimmingStroke, SwimInputMode } from '../types/index.ts';
import { HydrationEngine } from '../hydration/hydrationEngine.ts';

export class SwimmingEngine {
  /**
   * Computes total distance in meters from laps and pool length.
   */
  public static calculateTotalDistanceMeters(laps: number, poolLengthMeters: number = 25): number {
    return Math.max(0, laps * poolLengthMeters);
  }

  /**
   * Computes SWOLF hydrodynamic score for a lap.
   * Standard: SWOLF = Lap Time (seconds) + Number of Stroke Cycles.
   * A lower SWOLF indicates greater hydrodynamic efficiency.
   */
  public static calculateLapSwolf(lapTimeSeconds: number, strokeCount: number): number {
    return Math.round(lapTimeSeconds + strokeCount);
  }

  public static calculateSwolf(lapTimeSeconds: number, strokeCount: number): number {
    return this.calculateLapSwolf(lapTimeSeconds, strokeCount);
  }

  public static estimateSweatLossMl(durationMinutes: number, poolTempC: number = 27): number {
    const base = (durationMinutes / 45) * 450;
    const tempBonus = poolTempC > 28 ? 150 : 0;
    return Math.round(base + tempBonus);
  }

  /**
   * Classifies swimming efficiency based on SWOLF score for a 25m pool.
   */
  public static classifySwolfEfficiency(swolfScore: number): 'elite' | 'advanced' | 'intermediate' | 'recreational' {
    if (swolfScore <= 35) return 'elite';
    if (swolfScore <= 45) return 'advanced';
    if (swolfScore <= 55) return 'intermediate';
    return 'recreational';
  }

  /**
   * Calculates swimming pace per 100 meters in seconds.
   */
  public static calculatePacePer100mSec(totalDistanceMeters: number, durationSeconds: number): number {
    if (totalDistanceMeters <= 0 || durationSeconds <= 0) return 0;
    const hundreds = totalDistanceMeters / 100;
    return Math.round(durationSeconds / hundreds);
  }

  /**
   * Formats seconds into MM:SS format.
   */
  public static formatPace100m(paceSec: number): string {
    const m = Math.floor(paceSec / 60);
    const s = paceSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} / 100m`;
  }

  /**
   * Finalizes a swimming session (either poolside tap or post-swim log).
   */
  public static finalizeSession(
    sessionId: string,
    mode: SwimInputMode,
    poolLengthMeters: number,
    lapsCompleted: number,
    durationSeconds: number,
    strokeType: SwimmingStroke = 'freestyle',
    estimatedStrokeCountPerLap: number = 18
  ): SwimmingSession {
    const totalDistanceMeters = this.calculateTotalDistanceMeters(lapsCompleted, poolLengthMeters);
    const avgLapTimeSec = lapsCompleted > 0 ? durationSeconds / lapsCompleted : 0;
    const swolfScore = this.calculateLapSwolf(avgLapTimeSec, estimatedStrokeCountPerLap);
    const pacePer100mSec = this.calculatePacePer100mSec(totalDistanceMeters, durationSeconds);
    const sweatLossMl = HydrationEngine.calculateSwimmingSweatLossMl(durationSeconds, lapsCompleted);

    return {
      id: sessionId,
      mode,
      poolLengthMeters,
      lapsCompleted,
      totalDistanceMeters,
      durationSeconds,
      strokeType,
      swolfScore,
      pacePer100mSec,
      sweatLossMl,
      completedAt: new Date().toISOString()
    };
  }
}

/**
 * Water-Splash Protection & Lap Debounce Controller
 * Filters out false capacitive touch events caused by pool water splashes.
 */
export class WaterSplashLockController {
  private isLocked: boolean;
  private lastTapTimestamp: number;
  private readonly minLapIntervalMs: number;

  /**
   * @param minLapIntervalSeconds Minimum plausible seconds between laps (e.g. 10s for 25m pool)
   */
  constructor(minLapIntervalSeconds: number = 10) {
    this.isLocked = true; // locked by default at pool edge
    this.lastTapTimestamp = 0;
    this.minLapIntervalMs = minLapIntervalSeconds * 1000;
  }

  public setLocked(locked: boolean): void {
    this.isLocked = locked;
  }

  public unlock(): void {
    this.isLocked = false;
  }

  public lock(): void {
    this.isLocked = true;
  }

  public getIsLocked(): boolean {
    return this.isLocked;
  }

  /**
   * Validates if a tap is a genuine lap tap or stray water drop.
   * Returns true if tap is accepted and increments lap count.
   */
  public registerTap(now: number = Date.now()): boolean {
    // If water lock is on, taps are rejected unless unlocked
    if (this.isLocked) {
      return false;
    }

    // Debounce filter: reject if tapped too quickly (e.g. multiple water drops in < 10 sec)
    if (this.lastTapTimestamp > 0 && (now - this.lastTapTimestamp < this.minLapIntervalMs)) {
      return false; // rejected as false splash
    }

    this.lastTapTimestamp = now;
    return true; // accepted lap
  }
}
