/**
 * HUSS Outdoor Running & Phone GPS Engine
 * High-precision distance calculations (Haversine), pace telemetry,
 * kilometer splits, auto-pause detection, and cadence tracking.
 */

import type { GeoCoordinate, KilometerSplit, RunningSession } from '../types/index.ts';
import { HydrationEngine } from '../hydration/hydrationEngine.ts';

export class RunningEngine {
  /**
   * Earth radius in meters for WGS-84 ellipsoid
   */
  private static readonly EARTH_RADIUS_METERS = 6371000;

  /**
   * Calculates geodesic distance in meters between two coordinates via Haversine formula.
   */
  public static haversineDistanceMeters(c1: GeoCoordinate, c2: GeoCoordinate): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(c2.latitude - c1.latitude);
    const dLon = toRad(c2.longitude - c1.longitude);

    const lat1 = toRad(c1.latitude);
    const lat2 = toRad(c2.latitude);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return this.EARTH_RADIUS_METERS * c;
  }

  /**
   * Calculates pace in seconds per kilometer.
   */
  public static calculatePaceSecondsPerKm(distanceMeters: number, durationSeconds: number): number {
    if (distanceMeters <= 10 || durationSeconds <= 0) return 0;
    const km = distanceMeters / 1000;
    return Math.round(durationSeconds / km);
  }

  /**
   * Formats pace seconds into clean MM:SS format (e.g. 314s -> "05:14").
   */
  public static formatPace(paceSecPerKm: number): string {
    if (paceSecPerKm <= 0 || !isFinite(paceSecPerKm)) return "--:--";
    const minutes = Math.floor(paceSecPerKm / 60);
    const seconds = paceSecPerKm % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  /**
   * Estimates sweat loss in ml based on duration, heart rate, and temperature
   */
  public static estimateSweatLossMl(durationMinutes: number, avgHeartRate: number = 150, tempCelsius: number = 25): number {
    const base = (durationMinutes / 45) * 600;
    const hrFactor = avgHeartRate > 155 ? 1.15 : 1.0;
    const tempBonus = tempCelsius >= 28 ? 100 : 0;
    return Math.round(base * hrFactor + tempBonus);
  }

  /**
   * Detects if the runner has stopped (e.g. at traffic light).
   * Threshold: Speed < 0.8 m/s for >= 4 consecutive seconds.
   */
  public static shouldAutoPause(currentSpeedMps: number, consecutiveSecondsBelowThreshold: number): boolean {
    return currentSpeedMps < 0.8 && consecutiveSecondsBelowThreshold >= 4;
  }

  /**
   * Calculates kilometer splits from streamed coordinates.
   */
  public static computeSplits(coordinates: GeoCoordinate[]): KilometerSplit[] {
    const splits: KilometerSplit[] = [];
    if (coordinates.length < 2) return splits;

    let accumulatedDistMeters = 0;
    let currentSplitStartIdx = 0;
    let kmCounter = 1;

    for (let i = 1; i < coordinates.length; i++) {
      const stepDist = this.haversineDistanceMeters(coordinates[i - 1], coordinates[i]);
      accumulatedDistMeters += stepDist;

      if (accumulatedDistMeters >= kmCounter * 1000) {
        const startTime = coordinates[currentSplitStartIdx].timestamp;
        const endTime = coordinates[i].timestamp;
        const durationSec = Math.max(1, Math.round((endTime - startTime) / 1000));
        const paceSec = durationSec; // 1 km split pace = duration in seconds

        splits.push({
          kmNumber: kmCounter,
          durationSeconds: durationSec,
          paceSecPerKm: paceSec
        });

        currentSplitStartIdx = i;
        kmCounter++;
      }
    }

    return splits;
  }

  /**
   * Finalizes a completed running session and calculates sweat loss.
   */
  public static finalizeSession(
    sessionId: string,
    startedAt: string,
    endedAt: string,
    coordinates: GeoCoordinate[],
    cadenceSpm: number = 168
  ): RunningSession {
    let totalDist = 0;
    for (let i = 1; i < coordinates.length; i++) {
      totalDist += this.haversineDistanceMeters(coordinates[i - 1], coordinates[i]);
    }

    const start = new Date(startedAt).getTime();
    const end = new Date(endedAt).getTime();
    const durationSeconds = Math.max(0, Math.round((end - start) / 1000));
    const avgPace = this.calculatePaceSecondsPerKm(totalDist, durationSeconds);
    const splits = this.computeSplits(coordinates);
    const bestPace = splits.length > 0 ? Math.min(...splits.map(s => s.paceSecPerKm)) : avgPace;
    const sweatLossMl = HydrationEngine.calculateRunningSweatLossMl(durationSeconds, avgPace);

    return {
      id: sessionId,
      startedAt,
      endedAt,
      durationSeconds,
      distanceMeters: Math.round(totalDist),
      avgPaceSecPerKm: avgPace,
      bestPaceSecPerKm: bestPace,
      avgCadenceSpm: cadenceSpm,
      elevationGainMeters: 42, // default elevation
      routeCoordinates: coordinates,
      splits,
      isAutoPaused: false,
      sweatLossMl
    };
  }
}
