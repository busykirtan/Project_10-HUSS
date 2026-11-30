/**
 * HUSS Mobile Core Engine — Comprehensive Unit & Integration Test Suite
 * Tests all mathematical models, sport silos, dynamic hydration, rest timers, and streak shields.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { HydrationEngine } from '../core/hydration/hydrationEngine.ts';
import { GymEngine, RestTimerController } from '../core/workouts/gymEngine.ts';
import { RunningEngine } from '../core/running/runningEngine.ts';
import { SwimmingEngine, WaterSplashLockController } from '../core/swimming/swimmingEngine.ts';
import { StatsEngine } from '../core/stats/statsEngine.ts';
import { NutritionEngine } from '../core/nutrition/nutritionEngine.ts';
import { LevelingEngine } from '../core/stats/levelingEngine.ts';
import { AudioEngine } from '../core/audio/audioEngine.ts';
import { HussStore } from '../storage/storageEngine.ts';
import type { GeoCoordinate, LoggedGymSet, WeighInRecord } from '../core/types/index.ts';

describe('1. Dynamic Hydration Engine Tests', () => {
  it('correctly calculates baseline hydration target (weight * 35ml)', () => {
    const base74_5 = HydrationEngine.calculateBaseTargetMl(74.5);
    assert.equal(base74_5, 2608); // 74.5 * 35 = 2607.5 -> rounded to 2608

    const base80 = HydrationEngine.calculateBaseTargetMl(80);
    assert.equal(base80, 2800); // 80 * 35 = 2800
  });

  it('correctly calculates weather heat surcharge', () => {
    assert.equal(HydrationEngine.calculateWeatherSurchargeMl(32), 250);
    assert.equal(HydrationEngine.calculateWeatherSurchargeMl(36), 450);
    assert.equal(HydrationEngine.calculateWeatherSurchargeMl(22), 0);
  });

  it('correctly calculates workout sweat loss surcharges across different sports', () => {
    // Gym: 45 min lifting with 4,000 kg volume
    const gymSweat = HydrationEngine.calculateGymSweatLossMl(45 * 60, 4000);
    assert.equal(gymSweat, 450); // 400 base + 50 volume bonus

    // Run: 45 min at 05:20 pace
    const runSweat = HydrationEngine.calculateRunningSweatLossMl(45 * 60, 320);
    assert.equal(runSweat, 600); // 600ml

    // Run: 45 min at fast pace (04:45 pace < 300s -> +15% high intensity bonus)
    const fastRunSweat = HydrationEngine.calculateRunningSweatLossMl(45 * 60, 285);
    assert.equal(fastRunSweat, 690); // 600 * 1.15 = 690ml

    // Swimming: 45 min with 40 laps
    const swimSweat = HydrationEngine.calculateSwimmingSweatLossMl(45 * 60, 40);
    assert.equal(swimSweat, 500); // 450 + 50 lap bonus

    // Badminton: 45 min intense match
    const badmintonSweat = HydrationEngine.calculateSportSweatLossMl(45, 'intense');
    assert.equal(badmintonSweat, 875); // 700 * 1.25 = 875ml
  });

  it('correctly computes total dynamic hydration and high-energy vocal copy', () => {
    const total = HydrationEngine.computeTotalDynamicTargetMl(2600, 500, 250);
    assert.equal(total, 3350);

    const rec = HydrationEngine.evaluateHydration({
      baseTargetMl: 2600,
      workoutSurchargeMl: 500,
      weatherSurchargeMl: 250,
      totalTargetMl: 3350,
      consumedMl: 2000,
      logs: [],
      lastDrinkTimestamp: null
    });

    assert.equal(rec.urgency, 'high');
    assert.ok(rec.vocalMessage.includes("Huss! Huss! Huss!"));
  });
});

describe('2. Gym Strength & Rest Timer Engine Tests', () => {
  it('correctly calculates 1-Rep Max (1RM) using Epley formula', () => {
    // 80kg x 8 reps: 80 * (1 + 8/30) = 80 * 1.2667 = 101.33kg
    const oneRm = GymEngine.calculateEstimatedOneRepMax(80, 8);
    assert.equal(oneRm, 101.3);

    // 1 rep test
    assert.equal(GymEngine.calculateEstimatedOneRepMax(100, 1), 100);
  });

  it('correctly detects Personal Records (PR)', () => {
    assert.equal(GymEngine.isPersonalRecord(85, 8, 100), true); // 85*(1+8/30) = 107.7 > 100
    assert.equal(GymEngine.isPersonalRecord(70, 8, 100), false);
  });

  it('correctly sums total session tonnage volume', () => {
    const sets: LoggedGymSet[] = [
      { setNumber: 1, exerciseName: 'Bench Press', weightKg: 80, repsCompleted: 10, rpe: 7, completedAt: '' },
      { setNumber: 2, exerciseName: 'Bench Press', weightKg: 82.5, repsCompleted: 8, rpe: 8, completedAt: '' },
      { setNumber: 3, exerciseName: 'Bench Press', weightKg: 85, repsCompleted: 6, rpe: 9, completedAt: '' }
    ];
    // Volume: (80*10) + (82.5*8) + (85*6) = 800 + 660 + 510 = 1970 kg
    assert.equal(GymEngine.calculateSessionVolumeKg(sets), 1970);
  });

  it('rest timer state machine ticks, adds seconds, and formats correctly', () => {
    const timer = new RestTimerController(90); // 01:30
    assert.equal(timer.getFormattedTime(), '01:30');
    assert.equal(timer.getIsRunning(), false);

    timer.start();
    assert.equal(timer.getIsRunning(), true);

    timer.tick();
    assert.equal(timer.getFormattedTime(), '01:29');

    timer.addSeconds(30);
    assert.equal(timer.getFormattedTime(), '01:59');

    timer.skip();
    assert.equal(timer.getFormattedTime(), '00:00');
    assert.equal(timer.getIsRunning(), false);
  });
});

describe('3. Running & GPS Engine Tests', () => {
  it('correctly calculates Haversine distance between coordinates', () => {
    // 2 coordinates approximately 1 km apart in Mumbai
    const c1: GeoCoordinate = { latitude: 19.0760, longitude: 72.8777, timestamp: 1000 };
    const c2: GeoCoordinate = { latitude: 19.0850, longitude: 72.8777, timestamp: 2000 };
    const distanceMeters = RunningEngine.haversineDistanceMeters(c1, c2);

    assert.ok(distanceMeters > 990 && distanceMeters < 1015, `Expected ~1000m, got ${distanceMeters}`);
  });

  it('correctly calculates and formats pace', () => {
    // 5000 meters in 25 minutes (1500 seconds) = 300 sec/km = 05:00 /km
    const paceSec = RunningEngine.calculatePaceSecondsPerKm(5000, 1500);
    assert.equal(paceSec, 300);
    assert.equal(RunningEngine.formatPace(paceSec), '05:00');

    // 5420 meters in 28 min 15 sec (1695s) -> 312.7s -> 313s = 05:13
    const pace2 = RunningEngine.calculatePaceSecondsPerKm(5420, 1695);
    assert.equal(RunningEngine.formatPace(pace2), '05:13');
  });

  it('correctly detects auto-pause when runner is stationary', () => {
    assert.equal(RunningEngine.shouldAutoPause(0.5, 4), true); // speed < 0.8 and duration >= 4s
    assert.equal(RunningEngine.shouldAutoPause(0.5, 2), false); // not stationary long enough
    assert.equal(RunningEngine.shouldAutoPause(2.5, 10), false); // moving
  });
});

describe('4. Swimming & Poolside Touch Engine Tests', () => {
  it('correctly calculates swimming total distance from pool length and laps', () => {
    assert.equal(SwimmingEngine.calculateTotalDistanceMeters(36, 25), 900);
    assert.equal(SwimmingEngine.calculateTotalDistanceMeters(20, 50), 1000);
  });

  it('computes SWOLF score and classifies hydrodynamic efficiency', () => {
    // 25m lap in 18 seconds with 17 strokes = SWOLF 35 (Elite)
    const swolf = SwimmingEngine.calculateLapSwolf(18, 17);
    assert.equal(swolf, 35);
    assert.equal(SwimmingEngine.classifySwolfEfficiency(swolf), 'elite');
  });

  it('calculates pace per 100m in swimming', () => {
    // 1000m in 1200 seconds (20 mins) -> 120 sec per 100m -> "02:00 / 100m"
    const pace100m = SwimmingEngine.calculatePacePer100mSec(1000, 1200);
    assert.equal(pace100m, 120);
    assert.equal(SwimmingEngine.formatPace100m(pace100m), '02:00 / 100m');
  });

  it('water-splash lock controller rejects false droplet taps when locked', () => {
    const splashLock = new WaterSplashLockController(10); // 10s min debounce
    assert.equal(splashLock.getIsLocked(), true);

    // Touch attempt while locked -> Rejected!
    assert.equal(splashLock.registerTap(1000), false);

    // Unlock screen
    splashLock.setLocked(false);
    assert.equal(splashLock.getIsLocked(), false);

    // Genuine lap tap -> Accepted!
    assert.equal(splashLock.registerTap(1000), true);

    // Stray water droplet hitting screen 2 seconds later -> Debounce Rejected!
    assert.equal(splashLock.registerTap(3000), false);

    // Lap completed 12 seconds later -> Accepted!
    assert.equal(splashLock.registerTap(13500), true);
  });
});

describe('5. Physical Stats & Streak Recovery Shield Tests', () => {
  it('calculates BMI correctly', () => {
    // 74.5 kg, 178 cm -> BMI = 74.5 / (1.78^2) = 23.5
    const bmi = StatsEngine.calculateBmi(74.5, 178);
    assert.equal(bmi, 23.5);
  });

  it('calculates 7-day smoothed moving average for body weight', () => {
    const weighIns: WeighInRecord[] = [
      { id: '1', date: '2026-11-20', weightKg: 76.0 },
      { id: '2', date: '2026-11-21', weightKg: 75.5 },
      { id: '3', date: '2026-11-22', weightKg: 75.8 }, // spike
      { id: '4', date: '2026-11-23', weightKg: 75.2 },
      { id: '5', date: '2026-11-24', weightKg: 75.0 },
      { id: '6', date: '2026-11-25', weightKg: 74.8 },
      { id: '7', date: '2026-11-26', weightKg: 74.5 }
    ];
    // Sum = 526.8 / 7 = 75.257 -> 75.3 kg
    const smoothed = StatsEngine.calculate7DaySmoothedWeightKg(weighIns);
    assert.equal(smoothed, 75.3);
  });

  it('streak is preserved when Rest Day / Sickness Shield is active', () => {
    const workouts = ['2026-11-25', '2026-11-26', '2026-11-27'];
    const shielded = ['2026-11-28']; // Planned Rest Day
    const today = '2026-11-29'; // Workout today

    const res = StatsEngine.evaluateStreak(
      [...workouts, today],
      shielded,
      today
    );

    // 5 consecutive days preserved without broken streak
    assert.equal(res.streakDays, 5);
  });
});

describe('6. Nutrition & Indian + Gym Meal Database Tests', () => {
  it('finds Indian meals and gym staples in food database', () => {
    const roti = NutritionEngine.searchFood('roti');
    assert.ok(roti.length > 0);
    assert.equal(roti[0].name.includes('Roti'), true);

    const whey = NutritionEngine.searchFood('whey');
    assert.ok(whey.length > 0);
    assert.equal(whey[0].proteinG, 25);
  });

  it('calculates remaining macros correctly', () => {
    const target = { targetCalories: 2400, targetProteinG: 180, targetCarbsG: 250, targetFatG: 65 };
    const consumed = { calories: 1800, proteinG: 140, carbsG: 200, fatG: 50 };

    const remaining = NutritionEngine.computeRemainingMacros(target, consumed);
    assert.equal(remaining.calories, 600);
    assert.equal(remaining.proteinG, 40);
    assert.equal(remaining.carbsG, 50);
    assert.equal(remaining.fatG, 15);
  });
});

describe('7. Offline-First State Store & Dynamic Surcharge Integration Tests', () => {
  it('store dynamically recalculates total hydration when workouts are logged', () => {
    const store = HussStore.getInstance();
    const initialHydration = store.getHydration();
    assert.equal(initialHydration.baseTargetMl, 2608);

    // Log a gym workout with 400ml sweat loss
    store.addWorkoutSweatSurcharge(400);
    const afterGym = store.getHydration();
    assert.equal(afterGym.workoutSurchargeMl, 400);
    assert.equal(afterGym.totalTargetMl, 2608 + 400);

    // Log drinking 500ml water
    store.logWater(500, 'quick_bottle_500');
    const afterDrink = store.getHydration();
    assert.equal(afterDrink.consumedMl, 500);
    assert.equal(afterDrink.logs.length, 1);
  });
});

describe('8. Court & Field Sports Engine Tests', () => {
  it('correctly calculates sweat loss based on duration and intensity multipliers', () => {
    // 45 min moderate (0.8x)
    assert.equal(HydrationEngine.calculateSportSweatLossMl(45, 'moderate'), 560);
    // 45 min high (1.0x)
    assert.equal(HydrationEngine.calculateSportSweatLossMl(45, 'high'), 700);
    // 45 min intense (1.25x tournament mode)
    assert.equal(HydrationEngine.calculateSportSweatLossMl(45, 'intense'), 875);
    // 90 min football match high intensity
    assert.equal(HydrationEngine.calculateSportSweatLossMl(90, 'high'), 1400);
  });
});

describe('9. RPG Athletic Leveling Engine Tests', () => {
  it('calculates XP gain accurately across athletic activities', () => {
    const xp = LevelingEngine.calculateXpGain({
      gymSetsLogged: 10,       // 500 XP
      distanceRunKm: 5,        // 500 XP
      swimLapsCompleted: 20,   // 500 XP
      waterMlLogged: 1000,     // 80 XP
      workoutsFinished: 1,     // 150 XP
      activeStreakDays: 14     // 280 XP
    });
    assert.equal(xp, 500 + 500 + 500 + 80 + 150 + 280);
  });

  it('correctly maps total cumulative XP to levels and rank tiers', () => {
    // Level 1 Rookie Athlete
    const lvl1 = LevelingEngine.computeLevelFromTotalXp(250);
    assert.equal(lvl1.currentLevel, 1);
    assert.equal(lvl1.rankTier, 'rookie');
    assert.equal(lvl1.rankTitle, 'Rookie Athlete');

    // Level 10+ Grinder (~45,000 cumulative XP)
    const lvl11 = LevelingEngine.computeLevelFromTotalXp(45000);
    assert.ok(lvl11.currentLevel >= 10);
    assert.equal(lvl11.rankTier, 'grinder');
    assert.equal(lvl11.rankTitle, 'Grinder');

    // Level 25+ Savage (~300,000 cumulative XP)
    const lvl25 = LevelingEngine.computeLevelFromTotalXp(300000);
    assert.ok(lvl25.currentLevel >= 25);
    assert.equal(lvl25.rankTier, 'savage');

    // Level 50+ HUSS Beast (~1,300,000 cumulative XP)
    const lvl50 = LevelingEngine.computeLevelFromTotalXp(1300000);
    assert.ok(lvl50.currentLevel >= 50);
    assert.equal(lvl50.rankTier, 'beast');
    assert.equal(lvl50.rankTitle, 'HUSS Beast');
  });
});

describe('10. Auditory Engine & Sound Asset Verification Tests', () => {
  it('generates correct persona vocal quotes for each tone mode', () => {
    const coachPhrase = AudioEngine.playVocalShoutout('Athlete', 'coach');
    assert.ok(coachPhrase.includes('Huss! Huss! Huss! Hydrate Athlete!'));

    const drillPhrase = AudioEngine.playVocalShoutout('Athlete', 'drill_sergeant');
    assert.ok(drillPhrase.includes('DROP THAT WEIGHT'));

    const friendlyPhrase = AudioEngine.playVocalShoutout('Athlete', 'friendly');
    assert.ok(friendlyPhrase.includes('time to sip some water'));

    const minPhrase = AudioEngine.playVocalShoutout('Athlete', 'minimalist');
    assert.equal(minPhrase, 'Huss. Hydrate.');
  });

  it('registers valid physical audio asset file paths', () => {
    assert.ok(AudioEngine.ASSET_FILES.hussHydrateShoutout.endsWith('.wav'));
    assert.ok(AudioEngine.ASSET_FILES.restTimerBeep.endsWith('.wav'));
    assert.ok(AudioEngine.ASSET_FILES.prFanfare.endsWith('.wav'));
  });
});
