/**
 * HUSS Dynamic Hydration Engine
 * Computes baseline hydration, real-time sweat surcharges, weather compensation,
 * and high-energy "Huss Huss Huss" vocal notification schedules.
 */

import type { HydrationState, HydrationRecommendation, GymSession, RunningSession, SwimmingSession, SportSession } from '../types/index.ts';

export class HydrationEngine {
  /**
   * Calculates baseline daily hydration need from body weight.
   * Standard scientific guideline: 35ml per kg of body weight.
   */
  public static calculateBaseTargetMl(weightKg: number): number {
    if (weightKg <= 0) return 2500;
    return Math.round(weightKg * 35);
  }

  /**
   * Calculates weather surcharge based on ambient temperature.
   */
  public static calculateWeatherSurchargeMl(tempCelsius: number): number {
    if (tempCelsius >= 35) return 450;
    if (tempCelsius >= 30) return 250;
    if (tempCelsius >= 25) return 100;
    return 0;
  }

  /**
   * Calculates sweat loss from a Gym Strength session.
   * Standard: 400ml per 45 min of lifting.
   */
  public static calculateGymSweatLossMl(durationSeconds: number, totalVolumeKg: number = 0): number {
    const minutes = Math.max(0, durationSeconds / 60);
    const baseSweat = Math.round((minutes / 45) * 400);
    // Tonnage intensity bonus: +50ml for every 3,000kg lifted
    const volumeBonus = Math.floor(totalVolumeKg / 3000) * 50;
    return baseSweat + volumeBonus;
  }

  /**
   * Calculates sweat loss from an Outdoor Run based on distance, duration and pace.
   * Standard: 600ml per 45 min of running.
   */
  public static calculateRunningSweatLossMl(durationSeconds: number, avgPaceSecPerKm: number = 330): number {
    const minutes = Math.max(0, durationSeconds / 60);
    let baseSweat = Math.round((minutes / 45) * 600);
    // Fast pace bonus (< 5:00 min/km = 300 sec/km)
    if (avgPaceSecPerKm > 0 && avgPaceSecPerKm < 300) {
      baseSweat = Math.round(baseSweat * 1.15); // +15% high-intensity sweat rate
    }
    return baseSweat;
  }

  /**
   * Calculates sweat loss from a Swimming session.
   * Standard: 450ml per 45 min of swimming.
   */
  public static calculateSwimmingSweatLossMl(durationSeconds: number, lapsCompleted: number = 0): number {
    const minutes = Math.max(0, durationSeconds / 60);
    const baseSweat = Math.round((minutes / 45) * 450);
    // Sprint volume bonus (+25ml for every 20 laps)
    const lapBonus = Math.floor(lapsCompleted / 20) * 25;
    return baseSweat + lapBonus;
  }

  /**
   * Calculates sweat loss from court/field sports (Badminton, Football, etc.).
   * Standard: 700ml per 45 min of high-intensity play.
   */
  public static calculateSportSweatLossMl(durationMinutes: number, intensity: 'moderate' | 'high' | 'intense'): number {
    const multiplier = intensity === 'intense' ? 1.25 : intensity === 'high' ? 1.0 : 0.8;
    return Math.round((durationMinutes / 45) * 700 * multiplier);
  }

  /**
   * Computes the dynamic daily target summing base + workout surcharges + weather.
   */
  public static computeTotalDynamicTargetMl(
    baseTargetMl: number,
    workoutSurchargesTotalMl: number,
    weatherSurchargeMl: number
  ): number {
    return baseTargetMl + workoutSurchargesTotalMl + weatherSurchargeMl;
  }

  /**
   * Evaluates current hydration progress and generates high-energy vocal alert copy.
   */
  public static evaluateHydration(state: HydrationState, isPostWorkout: boolean = false): HydrationRecommendation {
    const deficitMl = Math.max(0, state.totalTargetMl - state.consumedMl);
    const percentage = state.totalTargetMl > 0 ? (state.consumedMl / state.totalTargetMl) * 100 : 0;

    if (isPostWorkout) {
      return {
        deficitMl,
        recommendedNextDrinkMl: 400,
        urgency: 'post_workout_urgent',
        vocalMessage: "Huss! Huss! Huss! High intensity workout finished. Drink 400ml right now to maintain peak recovery!"
      };
    }

    if (deficitMl >= 1000) {
      return {
        deficitMl,
        recommendedNextDrinkMl: 350,
        urgency: 'high',
        vocalMessage: `Huss! Huss! Huss! You're ${Math.round(deficitMl)}ml away from your target. Drink a glass right now!`
      };
    }

    if (deficitMl >= 500) {
      return {
        deficitMl,
        recommendedNextDrinkMl: 250,
        urgency: 'moderate',
        vocalMessage: "Huss! Huss! Huss! Stay on pace. Grab 250ml of water to stay locked in."
      };
    }

    return {
      deficitMl,
      recommendedNextDrinkMl: 150,
      urgency: 'optimal',
      vocalMessage: "Huss! Huss! Huss! Hydration target crushed! Optimal recovery maintained."
    };
  }

  /**
   * Generates vocal reminder phrase personalized by athlete tone mode
   */
  public static getVocalReminderPhrase(athleteName: string = 'Athlete', tone: any = 'coach'): string {
    switch (tone) {
      case 'drill_sergeant':
        return `DROP THAT WEIGHT AND DRINK! Huss! Huss! Huss! Hydrate immediately!`;
      case 'friendly':
        return `Hey ${athleteName}, time to sip some water and stay refreshed. Huss Huss Huss!`;
      case 'minimalist':
        return `Huss. Hydrate.`;
      case 'zen':
        return `Breathe, recover, and nourish your body with fresh water. Huss Huss Huss.`;
      case 'coach':
      default:
        return `Huss! Huss! Huss! Hydrate ${athleteName}! High water, high power.`;
    }
  }
}
