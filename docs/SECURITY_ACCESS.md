# HUSS — Device Security & Permissions Matrix (SECURITY_ACCESS.md)

> **App Name:** HUSS  
> **Tagline:** *"Huss Huss Huss"*  
> **Scope:** Native Mobile Device Permissions, Wearable Access, Biometric Security & Health Data Isolation  
> **Date:** November 2026 · Version 1.0

---

## 1. Overview & Principle of Least Privilege

HUSS interfaces with sensitive hardware sensors (GPS, pedometer, gyroscope, wrist heart-rate monitor) and personal biometric records (body weight, body fat %, heart rate, daily habits). 

To ensure complete user trust and battery longevity:
1. **Just-In-Time Requests:** Permissions are never requested in a single bulk screen on initial open. Each permission is requested in context right before the user triggers the corresponding capability (e.g. GPS is only asked when tapping "Start Outdoor Run").
2. **Transparent Value Explanations:** Every permission modal explains in clear language *why* HUSS needs access and how it operates in battery-optimized mode.
3. **Graceful Fallbacks:** If a user denies a permission (e.g., GPS or Camera), the app continues functioning flawlessly via manual logging or indoor treadmill/manual lap inputs.

---

## 2. Complete Native Device Permissions Matrix

### 2.1. Apple iOS (`Info.plist` Configuration)

| Key | Usage String Displayed to User | Purpose in HUSS |
| :--- | :--- | :--- |
| `NSLocationWhenInUseUsageDescription` | *"HUSS uses your location to track distance, running pace, and plot your route during outdoor runs and sports."* | Accurate GPS route drawing, kilometer splits, and live pace HUD. |
| `NSLocationAlwaysAndWhenInUseUsageDescription` | *"HUSS tracks your location in the background during active running sessions even when your screen is locked."* | Prevents lost route data when locking the phone or switching to music. |
| `NSMotionUsageDescription` | *"HUSS detects your daily movement, steps, and cadences to auto-detect exercise sessions."* | CoreMotion pedometer & auto-detection of walks and runs. |
| `NSHealthShareUsageDescription` | *"HUSS reads your heart rate, swimming distance, workouts, and resting vitals to compute your fitness improvement."* | Reads HealthKit data from Apple Watch (swim strokes, laps, active calories, RHR). |
| `NSHealthUpdateUsageDescription` | *"HUSS writes your logged workouts, dynamic water intake, and body weight to Apple Health to keep your records in sync."* | Two-way synchronization with Apple Health. |
| `NSCameraUsageDescription` | *"HUSS uses your camera to quickly photograph your meals for instant AI calorie and macro analysis."* | Photo food logging. |
| `NSMicrophoneUsageDescription` | *"HUSS uses your microphone to transcribe voice logs for your sets and meals."* | Hands-free voice commands at the gym. |
| `NSFaceIDUsageDescription` | *"HUSS secures your personal body measurements, weight progression, and health stats with Face ID."* | App biometric lock for personal privacy. |

---

### 2.2. Android (`AndroidManifest.xml` Configuration)

| Permission Tag | Protection Level | Purpose in HUSS |
| :--- | :--- | :--- |
| `android.permission.ACTIVITY_RECOGNITION` | Runtime (Dangerous) | Automatic exercise detection (identifies running, walking, cycling states). |
| `android.permission.ACCESS_FINE_LOCATION` | Runtime (Dangerous) | Precision GPS tracking for outdoor runs and sports. |
| `android.permission.ACCESS_BACKGROUND_LOCATION` | Runtime (Special Approval) | Background route recording during active runs when screen is off. |
| `android.permission.POST_NOTIFICATIONS` | Runtime (Android 13+) | Dynamic timed water reminders (*"Huss Huss Huss"*) and rest timer alerts. |
| `android.permission.FOREGROUND_SERVICE_LOCATION` | Normal / Service | Foreground notification service maintaining GPS recording with active status bar. |
| `android.permission.FOREGROUND_SERVICE_HEALTH` | Normal / Service (Android 14+) | Continuous heart rate and workout tracking from Wear OS companion. |
| `android.permission.health.READ_STEPS`, `READ_HEART_RATE`, `READ_EXERCISE`, `READ_HYDRATION` | Health Connect Runtime | Reading health vitals from Google Health Connect. |
| `android.permission.health.WRITE_EXERCISE`, `WRITE_HYDRATION`, `WRITE_WEIGHT` | Health Connect Runtime | Writing workout sessions and water logs to Google Health Connect. |
| `android.permission.USE_BIOMETRIC` | Normal | BiometricPrompt authentication (fingerprint / face unlock). |
| `android.permission.CAMERA` / `RECORD_AUDIO` | Runtime (Dangerous) | Photo meal analysis and voice workout logging. |

---

## 3. Data Storage & Cryptographic Security Architecture

```mermaid
flowchart TD
    subgraph Mobile Device
        UI[HUSS Mobile App]
        SEC_STORE[iOS Keychain / Android Keystore]
        MMKV[AES-256 Encrypted MMKV Cache]
        BIO[Biometric Auth Guard]
    end

    subgraph Transport Security
        TLS[TLS 1.3 + Certificate Pinning]
    end

    subgraph Cloud Infrastructure
        API[Hono.js Gateway]
        RLS[Supabase Row-Level Security Engine]
        DB[(PostgreSQL Encrypted at Rest AES-256)]
    end

    UI --> BIO
    BIO --> MMKV
    SEC_STORE -.->|Encrypt Key| MMKV
    UI --> TLS
    TLS --> API
    API --> RLS
    RLS --> DB
```

### 3.1. Local On-Device Encryption
- **MMKV Encryption:** All local user data (workout drafts, cached weight entries, water totals) are stored inside MMKV instances encrypted using **AES-256-CFB**.
- **Key Management:** The encryption key is randomly generated at install time and persisted inside the hardware-backed **iOS Keychain** (SecAccessControl with biometric constraint) or **Android Keystore** (TEE/StrongBox).
- **Zero Token Leakage:** Authentication JWTs and refresh tokens are strictly stored in Secure Store and never logged to console or crash reporting tools.

### 3.2. Transport Security
- All network traffic between HUSS clients and backend APIs communicates exclusively over **TLS 1.3**.
- Direct API connections utilize **Certificate Pinning** on production mobile builds to prevent Man-In-The-Middle (MITM) proxy attacks.

### 3.3. Database Row-Level Security (RLS)
Every table holding health and workout data has strict Postgres RLS policies activated:
```sql
ALTER TABLE body_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE hydration_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only read and mutate their own body measurements"
  ON body_measurements FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
```

---

## 4. Privacy, DPDP Act & GDPR Compliance

1. **Explicit Data Ownership:** The user owns 100% of their fitness logs and physical measurements. HUSS does not sell or share fitness metrics with third-party advertisers.
2. **One-Tap Data Export:** Settings allows full export of personal data into a structured `.zip` containing CSV files (`workouts.csv`, `hydration.csv`, `measurements.csv`).
3. **Hard Account Deletion:** Triggering "Delete My Account" permanently cascades and erases all database records and storage buckets associated with the user's UUID within 60 seconds.
