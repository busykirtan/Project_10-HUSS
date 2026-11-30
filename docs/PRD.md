# HUSS — Product Requirements Document (PRD)

> **App Name:** HUSS  
> **Tagline:** *"Huss Huss Huss"*  
> **Target Audience:** Personal use athletic fitness, multi-sport, physical stat & hydration tracking platform  
> **Platform (Phase 1):** Phone-Only (iOS & Android via React Native Expo) leveraging onboard smartphone sensors. Wearable/Watch companion to be added in Phase 2.  
> **Date:** November 2026 · Version 1.1 (Updated with User Specifications)

---

## 1. Executive Summary & Core Philosophy

**HUSS** is an elite, high-performance personal fitness operating system engineered to measure physical progress, manage diet and dynamic hydration, and track workouts with zero friction. 

### Key Rules Established by the User:
1. **Phone-First Engine:** All metrics (Running GPS, Pedometer/Motion detection, Swimming lap logging, Workout sets, Food/Water) are tracked and calculated directly using the smartphone's onboard hardware. (Smartwatch support is deferred to Phase 2).
2. **Dedicated Sport Silos:** The user selects their sport first (Gym/Strength, Running, Swimming, Badminton, Football, Tennis, Cycling, etc.) and attaches it to their routine. Each sport lives in its own dedicated silo so data (reps, pace, laps, court time) never gets mixed up.
3. **Dual Swimming Modes for Phone:**
   - **Mode A (Poolside Live HUD):** Giant waterproof tap counter with screen splash-lock to count laps as you touch the phone at the pool edge.
   - **Mode B (Post-Swim Log):** Enter pool length (25m / 50m / yards), total laps, stroke type, and duration to automatically calculate SWOLF and pace per 100m.
4. **Dynamic Hydration with Vocal Shoutout Alerts:**
   - Daily Water Target = Base ($Weight \times 35\text{ ml}$) + Workout Sweat Loss (based on sport & intensity) + Weather Heat Surcharge.
   - Timed notifications play an audible, high-energy **vocal shoutout audio clip** (*"Huss! Huss! Huss! Hydrate!"*) played at the phone's system volume.
5. **Diet & Nutrition:** Balanced support for both Indian meals (Rotis, Dal, Paneer, Rice, Sabzi) and Gym staples (Oats, Whey, Eggs, Chicken Breast). The user directly enters or confirms their meal with zero confusion.
6. **Smart Rest & Sickness Shield:** A 1-tap "Rest Day" or "Sick Day" toggle that protects streaks and silences workout alerts without guilt.
7. **Bulletproof Offline Logging:** Instant local caching so gym basements or pool dead zones never lose a set.
8. **Sunday Recap ("HUSS Wrapped"):** Weekly high-impact recap showing total kg lifted, km ran, laps swam, and water consumed.

---

## 2. System Pillars & Feature Breakdown

```mermaid
flowchart TD
    A[HUSS Phone Platform] --> B[Multi-Sport Silos]
    A --> C[Physical Stats & Progress]
    A --> D[Dynamic Hydration & Diet]
    A --> E[Phone Sensor Engine]

    B --> B1[Gym / Strength Tracker]
    B --> B2[Outdoor Running GPS HUD]
    B --> B3[Swimming: Poolside Tap + Post-Log]
    B --> B4[Field/Court Sports: Badminton, Football, etc.]

    C --> C1[Weight & Body Measurements]
    C --> C2[1RM & Volume Progression]
    C --> C3[Cardio Pace & SWOLF Trends]

    D --> D1[Dynamic Target = Base + Sweat Loss]
    D --> D2[Audible Vocal Shoutout: Huss Huss Huss Hydrate!]
    D --> D3[Mixed Indian & Gym Meal Tracker]

    E --> E1[Foreground & Background GPS]
    E --> E2[Accelerometer & Motion Recognition]
    E --> E3[Camera & Mic Voice Logging]
```

---

## 3. Detailed Specifications

### 3.1. Sport Selection & Isolated Tracking Silos
The user selects the sport before creating or executing a workout:

1. **Gym / Strength Training:**
   - User builds custom routines (e.g. Push, Pull, Legs, Core).
   - Tracks sets, reps, weight (kg/lbs), and RPE (1-10).
   - Automated rest timer with haptic vibration and audio cue.
   - Shows "ghost" numbers from previous sessions for instant comparison.
   - Computes total session tonnage ($Weight \times Reps$).

2. **Running (Phone GPS & Sensors):**
   - High-accuracy background GPS recording via `expo-location`.
   - Real-time HUD: Distance (km), Current Pace (min/km), Average Pace, Cadence (steps/min via phone accelerometer), and Elevation gain.
   - Auto-pause when stopped at traffic signals or resting.
   - Post-run route polyline map with kilometer split times.

3. **Swimming on Phone (Dual Options):**
   - **Poolside Live HUD:** Keep phone in waterproof case at the pool edge. Huge touch target on screen to tap each lap, complete with a "Water Splash Lock" to prevent accidental touches from water drops.
   - **Post-Swim Summary:** Enter pool length (default 25m or 50m), number of laps completed, stroke type (Freestyle, Breaststroke, Backstroke), and total elapsed time.
   - **SWOLF Efficiency Calculation:** Automatically computes $\text{SWOLF} = \text{Lap Time (sec)} + \text{Strokes per lap}$ and pace per 100m.

4. **Field, Court & Other Sports:**
   - Dedicated profiles for: Badminton, Football, Tennis, Cycling, HIIT, Basketball.
   - Tracks session duration, active intensity rating (Moderate, High, Intense), and estimated calorie expenditure.
   - Kept in separate history logs so sport statistics never cross-contaminate gym or running metrics.

---

### 3.2. Dynamic Hydration & Vocal Audio Notification Engine

1. **Dynamic Target Formula:**
   $$\text{Daily Target (ml)} = (\text{Body Weight (kg)} \times 35\text{ ml}) + \text{Sport Sweat Loss} + \text{Weather Surcharge}$$
   - *Gym Strength Workout:* $+400\text{ ml}$ per 45 min.
   - *Outdoor Run:* $+600\text{ ml}$ per 45 min.
   - *Swimming Session:* $+450\text{ ml}$ per 45 min.
   - *Badminton / Football:* $+700\text{ ml}$ per 45 min.
   - *Weather Surcharge:* $+250\text{ ml}$ if ambient temperature $>30^\circ\text{C}$.

2. **Audible High-Energy Vocal Shoutout:**
   - Custom audio asset bundled natively: `huss_hydrate_shoutout.mp3`.
   - Voice: High-energy, crisp vocal hook: *"Huss! Huss! Huss! Hydrate!"*
   - Plays through the notification audio channel honoring current device volume settings.
   - Notification copy: *"Huss Huss Huss! You're lagging on water. Drink 350ml right now to keep recovery locked in!"*
   - Timed every 2.5 hours during active hours, with an automatic trigger 15 minutes after finishing any sport session.

---

### 3.3. Physical Stats & Progress Measurement
- Daily/weekly weigh-ins with 7-day smoothed trendlines (smoothing out normal water weight spikes).
- Measurements: Height, Weight, Body Fat %, Chest, Waist, Arms.
- Fitness Improvement Indices:
  * Strength: Estimated 1RM ($Weight \times (1 + \frac{Reps}{30})$) progression charts.
  * Cardio: 5K pace drops at similar cadence.
  * Swimming: SWOLF reduction trendline over months.

---

### 3.4. Diet & Nutrition Tracking
- Designed for a mix of Indian home food (Rotis, Dal, Paneer, Sabzi, Rice) and gym staples (Oats, Whey, Eggs, Chicken).
- User enters what they eat directly with zero ambiguity.
- Calculates daily Calories, Protein (g), Carbohydrates (g), and Fats (g) with visual progress bars.
