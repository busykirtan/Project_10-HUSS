# HUSS — Personal Athletic & Fitness Operating System

> **Tagline:** *"Huss Huss Huss"*  
> **Platform:** Cross-Device Fitness Platform (Phase 1: Phone-Only Sensor Compute)  
> **Target Audience:** Personal use athletic tracking, multi-sport execution, dynamic hydration & physical progress measurement.

---

## 📁 Repository Structure

```
Project_10-Huss/
├── mobile/                      # Production TypeScript Core Logic & Domain Engines
│   ├── package.json             # Mobile core package with test scripts
│   ├── tsconfig.json            # Strict TypeScript configuration
│   └── src/
│       ├── core/                # Pure domain engines (Hydration, Gym, Running, Swimming, Stats, Nutrition)
│       ├── storage/             # Offline-first state store & persistence
│       └── tests/               # 21 unit & integration tests (100% passing)
│
├── docs/                        # Complete project documentation & specifications
│   ├── PRD.md                   # Product Requirements Document
│   ├── TRD.md                   # Technical Requirements & Architecture Document
│   ├── SECURITY_ACCESS.md       # Device Permissions & Security Architecture
│   ├── TICKETS.md               # Feature Breakdown & Jira/Linear Tickets
│   ├── IMPROVEMENTS.md          # Progress, Done/Next/Backlog Tracker
│   ├── DAILY_LOG.md             # Daily Work Done & Engineering Changelog
│   └── STITCH_UI_PROMPTS.md     # Master 13-Screen Prompts Catalog for Stitch
│
├── stitch_huss/                 # Stitch-generated UI screens & interactive prototype
│   ├── index.html               # Master interactive phone prototype runner
│   ├── huss-interactive.js      # Universal cross-screen JS engine & audio synthesizer
│   ├── huss_design_system.md    # Design system tokens, typography & components
│   └── huss_ui_01 ... 13/       # All 13 interactive HTML screens & assets
│
└── README.md                    # This file
```

---

## 🧪 Running the Core Logic Tests

To run the full unit and integration test suite verifying all mathematical formulas and algorithms:

```bash
cd mobile
npm test
```
*(Runs 21 unit tests across all 7 domain engines with 100% pass rate).*

---

## 📖 Quick Links to Documentation

- **[Product Requirements Document (PRD)](docs/PRD.md):** User-decided workouts, isolated sport silos, dynamic water intake formula, and food tracking.
- **[Technical Requirements Document (TRD)](docs/TRD.md):** Phone sensor pipelines, GPS Kalman filtering, offline-first sync, and PostgreSQL database schema.
- **[Security & Permissions (SECURITY_ACCESS.md)](docs/SECURITY_ACCESS.md):** iOS & Android permissions, biometric Face ID lock, and local AES-256 storage.
- **[Engineering Tickets (TICKETS.md)](docs/TICKETS.md):** Granular feature backlog with user stories and acceptance criteria.
- **[Living Tracker (IMPROVEMENTS.md)](docs/IMPROVEMENTS.md):** What we have done, what we are gonna do next, and future backlog.
- **[Daily Work Log (DAILY_LOG.md)](docs/DAILY_LOG.md):** Daily engineering log and work done changelog.
- **[Stitch UI Prompts (STITCH_UI_PROMPTS.md)](docs/STITCH_UI_PROMPTS.md):** Complete master prompts for all 13 interactive mobile screens.
