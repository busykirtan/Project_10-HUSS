# HUSS — Technical Requirements Document (TRD)

> **App Name:** HUSS  
> **Tagline:** *"Huss Huss Huss"*  
> **Architecture:** Phone-First Architecture (iOS & Android via Expo) with Local Sensor Compute & Supabase Backend  
> **Date:** November 2026 · Version 1.1 (Updated with User Specifications)

---

## 1. System Architecture Overview

HUSS is architected as an **offline-first, phone-computed personal fitness engine**. All sensory processing (running GPS, motion steps/cadence, poolside swim lap counter, voice/photo parsing) is executed directly on the smartphone, with seamless background synchronization to PostgreSQL (Supabase).

```mermaid
graph TB
    subgraph Mobile Device (iOS & Android)
        APP[HUSS React Native Expo App]
        SENSORS[Phone Sensors: GPS + Accelerometer + Pedometer]
        AUDIO[Audio Engine: huss_hydrate_shoutout.mp3]
        LOCAL[(MMKV Encrypted Cache AES-256)]
    end

    subgraph Audio & Push Notification Pipeline
        NOTIF[Expo Notifications Engine]
        CHANNEL[High-Priority Audio Channel]
    end

    subgraph Backend Cloud Services
        API[Hono.js API Server]
        DB[(Supabase PostgreSQL 17)]
        STORAGE[Supabase Storage S3]
    end

    SENSORS --> APP
    APP --> LOCAL
    LOCAL <--> API
    API --> DB
    APP --> STORAGE
    NOTIF --> CHANNEL
    CHANNEL --> AUDIO
```

---

## 2. Phone Sensor Pipelines & Implementation

### 2.1. GPS Running Engine
- Implemented using `expo-location` with foreground service notification on Android and `UIBackgroundModes: ['location']` on iOS.
- **Accuracy:** `Accuracy.High` ($<5\text{m}$ variance) during active running.
- **Kalman Filtering:** Filters out multipath GPS noise in urban canyons.
- **Auto-Pause:** Halts session timer when velocity drops below $0.8\text{ m/s}$ for $>4$ seconds, resumes instantly upon acceleration.

### 2.2. Swimming Engine on Phone (Dual Mode)
- **Mode A: Poolside Tap HUD with Splash Lock:**
  - Displays a high-contrast full-screen touch zone ($90\%$ of screen area).
  - Tapping anywhere logs $+1$ Lap and recalculates split pace.
  - Includes a long-press (3-second) slide lock to prevent accidental triggers from pool water droplets.
- **Mode B: Post-Swim Entry:**
  - User selects Pool Length (25m, 50m, custom), Stroke Type (Freestyle, Breaststroke, Backstroke, Butterfly), total laps, and total duration.
  - Automatically computes SWOLF score:
    $$\text{SWOLF} = \text{Average Lap Time (sec)} + \text{Estimated Strokes per Lap}$$

### 2.3. Audio Notification System ("Huss! Huss! Huss! Hydrate!")
- **Custom Sound Asset:** `assets/sounds/huss_hydrate_shoutout.mp3` bundled in the app package.
- **Android Notification Channel:**
  - `channelId: 'huss_hydration_shoutout'`
  - `importance: AndroidImportance.MAX`
  - `sound: 'huss_hydrate_shoutout.mp3'`
  - `audioAttributes: { usage: AudioUsage.ALARM, contentType: AudioContentType.SONIFICATION }`
  - Ensures the shoutout is clearly audible at the current device alarm/ringtone volume.
- **iOS APNs Sound Configuration:**
  - `sound: 'huss_hydrate_shoutout.wav'` packaged in the iOS app root bundle.

---

## 3. Database Schema (Strictly Isolated Sport Silos)

```sql
-- 1. Workout Routines & Templates (Gym / Strength)
CREATE TABLE workout_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sport_category TEXT NOT NULL DEFAULT 'gym_strength',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE template_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID REFERENCES workout_templates(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  target_sets INT NOT NULL DEFAULT 4,
  target_reps INT NOT NULL DEFAULT 8,
  target_weight_kg NUMERIC(6,2),
  rest_seconds INT DEFAULT 90,
  order_index INT NOT NULL
);

-- 2. Gym Workout Sessions
CREATE TABLE gym_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  template_id UUID REFERENCES workout_templates(id),
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  total_volume_kg NUMERIC(10,2) DEFAULT 0,
  perceived_rpe INT CHECK (perceived_rpe BETWEEN 1 AND 10)
);

CREATE TABLE gym_sets_logged (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_session_id UUID REFERENCES gym_sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  set_number INT NOT NULL,
  weight_kg NUMERIC(6,2) NOT NULL,
  reps_completed INT NOT NULL,
  rpe NUMERIC(3,1),
  is_pr BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Running Sessions (Siloed from Gym)
CREATE TABLE running_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL,
  duration_seconds INT NOT NULL,
  distance_meters NUMERIC(8,2) NOT NULL,
  avg_pace_sec_km INT NOT NULL,
  best_pace_sec_km INT NOT NULL,
  cadence_spm INT,
  elevation_gain_m NUMERIC(6,2),
  polyline_route TEXT
);

-- 4. Swimming Sessions (Siloed from Gym & Running)
CREATE TABLE swimming_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  input_mode TEXT CHECK (input_mode IN ('poolside_tap', 'post_swim_log')),
  pool_length_meters INT NOT NULL DEFAULT 25,
  laps_completed INT NOT NULL,
  total_distance_meters INT NOT NULL,
  duration_seconds INT NOT NULL,
  stroke_type TEXT NOT NULL, -- 'freestyle', 'breaststroke', 'backstroke', 'mixed'
  swolf_score INT NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Field & Court Sports (Badminton, Football, Tennis, Cycling)
CREATE TABLE sport_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  sport_type TEXT NOT NULL, -- 'badminton', 'football', 'tennis', 'cycling', etc.
  duration_minutes INT NOT NULL,
  intensity_level TEXT CHECK (intensity_level IN ('moderate', 'high', 'intense')),
  estimated_calories INT NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Hydration Engine Logs
CREATE TABLE hydration_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  amount_ml INT NOT NULL
);

CREATE TABLE daily_hydration_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  base_target_ml INT NOT NULL,
  workout_surcharge_ml INT DEFAULT 0,
  weather_surcharge_ml INT DEFAULT 0,
  final_target_ml INT NOT NULL,
  consumed_ml INT DEFAULT 0,
  UNIQUE(user_id, date)
);

-- 7. Diet & Meal Logs (Mixed Indian & Western Gym Foods)
CREATE TABLE food_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout')),
  food_name TEXT NOT NULL,
  quantity_description TEXT NOT NULL,
  calories INT NOT NULL,
  protein_g NUMERIC(5,1) NOT NULL,
  carbs_g NUMERIC(5,1) NOT NULL,
  fat_g NUMERIC(5,1) NOT NULL
);
```
