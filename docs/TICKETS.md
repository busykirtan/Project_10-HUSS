# HUSS — Engineering Feature Tickets Breakdown (TICKETS.md)

> **App Name:** HUSS  
> **Tagline:** *"Huss Huss Huss"*  
> **Project Code:** `HUSS`  
> **Date:** November 2026 · Version 1.1 (Updated with User Specifications)

---

## Epic 1: Foundation, Onboarding & Physical Profile

### [HUSS-101] User Onboarding & Physical Baseline (Phone-Only)
- **Type:** User Story | **Priority:** P0 | **Points:** 5
- **Description:** Setup baseline stats (Height, Weight, Age, Gender) using mobile screen inputs.
- **Acceptance Criteria:**
  - Displays HUSS logo with tagline *"Huss Huss Huss"*.
  - Height & Weight inputs with unit toggle (kg/lbs, cm/ft).
  - Computes baseline hydration: $Weight \times 35\text{ ml}$.

### [HUSS-102] Biometric App Lock & Local MMKV Encryption
- **Type:** Security Task | **Priority:** P1 | **Points:** 3
- **Description:** Encrypt all local phone records with AES-256 and lock with Face ID / Fingerprint.

---

## Epic 2: Custom Routines & Sport Selection

### [HUSS-201] Sport Selector & Custom Workout Routine Builder
- **Type:** User Story | **Priority:** P0 | **Points:** 8
- **Description:** User selects their sport first (Gym, Running, Swimming, Badminton, Football, etc.) and creates independent workout routines without cross-metric mixing.
- **Acceptance Criteria:**
  - Dedicated sport selector interface.
  - Multi-sport isolation: Strength workouts hold sets/reps/weights; running holds GPS routes; swimming holds laps/pool length; sports hold time/intensity.

### [HUSS-202] Live Gym Workout Set Logger with Ghost Data & Rest Timer
- **Type:** User Story | **Priority:** P0 | **Points:** 8
- **Description:** Distraction-free gym logger with previous session ghost stats, one-tap set checkoff, and haptic rest timer.

---

## Epic 3: Multi-Sport Tracking on Phone (Running, Swimming & Sports)

### [HUSS-301] Phone Background GPS Running Tracker & Live Pace HUD
- **Type:** User Story | **Priority:** P0 | **Points:** 8
- **Description:** High-accuracy running HUD with distance (km), current pace, split times, and auto-pause.

### [HUSS-302] Dual-Mode Phone Swimming Tracker (Poolside Tap + Post-Swim Log)
- **Type:** User Story | **Priority:** P0 | **Points:** 8
- **Description:** Track swimming entirely on phone without a watch.
- **Acceptance Criteria:**
  - **Mode A (Poolside Live HUD):** Giant full-screen touch button to count laps with a 3-second long-press splash lock against water drops.
  - **Mode B (Post-Swim Log):** Input pool length (25m/50m), laps, stroke type, and time.
  - Computes SWOLF score ($\text{Lap Time} + \text{Strokes}$) and pace per 100m.

### [HUSS-303] Field & Court Sports Tracker (Badminton, Football, Tennis)
- **Type:** User Story | **Priority:** P1 | **Points:** 5
- **Description:** Track match/game time and intensity for competitive sports, stored in dedicated sport logs.

---

## Epic 4: Dynamic Hydration & Vocal Audio Notification Engine

### [HUSS-401] Real-Time Dynamic Hydration Target Engine
- **Type:** Feature | **Priority:** P0 | **Points:** 5
- **Description:** Computes dynamic water target = Base ($Weight \times 35\text{ ml}$) + Sport Sweat Surcharge + Weather Surcharge.

### [HUSS-402] High-Energy Vocal Shoutout Audio Alert ("Huss! Huss! Huss! Hydrate!")
- **Type:** Feature | **Priority:** P0 | **Points:** 5
- **Description:** Bundled audio vocal shoutout playing over phone notification channel at device volume.
- **Acceptance Criteria:**
  - Plays `huss_hydrate_shoutout.mp3` with crisp vocal audio: *"Huss! Huss! Huss! Hydrate!"*.
  - Configured as high-priority alarm/notification sound on iOS and Android.
  - Triggers every 2.5 hours during active hours if behind target, and 15 mins post-workout.

---

## Epic 5: Diet & Food Intake (Mixed Indian & Gym Staples)

### [HUSS-501] Direct Meal Logger (Indian + Gym Nutrition)
- **Type:** Feature | **Priority:** P0 | **Points:** 5
- **Description:** Log Indian home meals (Rotis, Dal, Paneer, Rice) and gym staples (Oats, Whey, Eggs, Chicken).
- **Acceptance Criteria:**
  - Explicit manual, voice, or photo entry with clear item confirmation.
  - Daily progress bars for Calories, Protein, Carbs, and Fats.

---

## Epic 6: Physical Stats & Fitness Improvement Analytics

### [HUSS-601] Weight & Body Metrics Progression Graphs
- **Type:** Feature | **Priority:** P0 | **Points:** 5
- **Description:** Track weight with 7-day smoothed moving average and circumference measurements.

### [HUSS-602] Multi-Sport Performance Velocity Analytics
- **Type:** Feature | **Priority:** P0 | **Points:** 5
- **Description:** 1RM strength curves for gym, pace improvement for running, and SWOLF score reduction for swimming.
