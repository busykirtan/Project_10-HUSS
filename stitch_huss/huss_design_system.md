---
name: "HUSS Smart Wellness"
description: "Light, airy athletic wellness design system matching the soft cool-gray surfaces, sky-blue and lime-green bento cards, semi-circular gauges, and dark floating pill navigation dock of the reference."
---

## Overview

HUSS is an elite, cross-device athletic performance and biometric tracking system styled with the exact visual language of the reference: soft cool-gray canvas (`#EEF2F5`), crisp white and sky-blue (`#9CD8EE`) rounded bento cards, lime-green (`#BCE25C`) segmented progress bars and completion badges, coral (`#EB7450`) biometric icon circles, and the signature dark charcoal (`#1E2326`) floating bottom navigation dock with a sky-blue active circle.

## Colors

Light mode is the default and only polarity. Surfaces use soft cool-gray (`#EEF2F5`) with crisp white (`#FFFFFF`) and sky-blue (`#9CD8EE`) cards. **Sky Blue** (`#9CD8EE`) anchors hydration cards, hero onboarding, semi-circular gauges, and active nav pills. **Lime Green** (`#BCE25C`) drives segmented hydration bars, completion checkmarks, and active workout highlights. **Coral** (`#EB7450`) highlights biometric/heart-rate icon badges. **Dark Charcoal** (`#1E2326`) anchors primary ink and the floating bottom navigation bar.

```yaml
colors:
  primary: "#9CD8EE"
  on-primary: "#181C1F"
  primary-container: "#D8F0FA"
  on-primary-container: "#181C1F"
  secondary: "#BCE25C"
  on-secondary: "#181C1F"
  secondary-container: "#EAF6CC"
  on-secondary-container: "#181C1F"
  tertiary: "#EB7450"
  on-tertiary: "#2F2F2F"
  tertiary-container: "#FCE4DC"
  on-tertiary-container: "#181C1F"
  surface: "#EEF2F5"
  on-surface: "#181C1F"
  on-surface-variant: "#5C666D"
  surface-container-low: "#E5ECF0"
  surface-container: "#FFFFFF"
  surface-container-high: "#F7FAFC"
  surface-container-highest: "#DCE4E9"
  nav-surface: "#1E2326"
  on-nav-surface: "#FFFFFF"
  outline: "#CFD8DE"
  outline-variant: "#E2E8EC"
  success: "#BCE25C"
  on-success: "#181C1F"
  warning: "#EB7450"
  on-warning: "#2F2F2F"
  error: "#D94436"
  on-error: "#0B0B0B"
  coral: "#EB7450"
  purple: "#7C6CE0"
```

## Typography

**Plus Jakarta Sans** provides the clean, geometric, approachable wellness aesthetic of the reference for headlines, greetings, and large metrics. **Inter** keeps body copy and exercise lists crisp, and **Spline Sans Mono** handles tabular timers, weights, and telemetry.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 52px
    fontWeight: 800
    lineHeight: 56px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.75px
  display-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -1px
  display-md-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first `390px` viewport with `20px` horizontal page padding and a clean `4px`/`8px` spacing rhythm matching the reference's airy card spacing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  section: 24px
  page-margin: 20px
```

## Elevation & Depth

Cards sit cleanly on the `#EEF2F5` cool-gray canvas using tonal contrast (`#FFFFFF` white cards, `#9CD8EE` sky-blue cards, `#E5ECF0` nested stat pills) without heavy borders or harsh shadows.

## Shapes

Matching the reference's signature soft bento geometry: outer cards use `24px` (`xl`) or `28px` (`2xl`) radii, nested containers use `16px` (`md`), and pills, segmented bars, icon circles, and the dark floating bottom navigation bar use `9999px` (`full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  2xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Snappy `120ms` `ease-out` transitions on toggles, quick-log pills, and tab switches.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Direct, motivating wellness and athletic copy (`HUSS HUSS HUSS`) with crisp metric units (`kg`, `ml`, `kcal`, `BPM`, `/km`) in `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
