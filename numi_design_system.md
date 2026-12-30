---
name: "NUMI — Design System"
description: "Modern, welcoming youth fintech design system with mint-green, lavender, peach, yellow, cream surfaces, and deep-purple contrast."
---

## Overview

NUMI is a personal financial evolution platform for young people aged 12 to 21 ("Aprenda. Organize. Evolua."). The interface balances the clarity of a modern fintech with a warm, approachable personality—never childish, never generic. Content sits on warm cream surfaces with crisp white cards, soft ambient depth, and subtle gamification accents. The official NUMI mascot—an abstract, geometric, rounded mint-green creature with minimalist expressions and a lavender accent—appears across key moments to convey progress, trust, and encouragement.

## Colors

The palette pairs a warm cream canvas with deep-purple typography for high-contrast legibility, anchored by mint green as the primary brand color, lavender for secondary highlights, peach for soft alerts and spending accents, and warm yellow for achievements and rewards.

```yaml
colors:
  mint: "#6ECBA7"
  mint-soft: "#E2F7EE"
  lavender: "#C4B0F3"
  lavender-soft: "#EFE9FE"
  peach: "#F7B199"
  peach-soft: "#FDECE6"
  yellow: "#F6C453"
  yellow-soft: "#FEF5DB"
  cream: "#FAF6F0"
  deep-purple: "#2E2344"
  deep-purple-muted: "#65587F"
  success: "#1F8A61"
  warning: "#D97706"
  light:
    primary: "#006C50"
    on-primary: "#FFFFFF"
    primary-container: "#6ECBA7"
    on-primary-container: "#0B2E22"
    secondary: "#5B4399"
    on-secondary: "#FFFFFF"
    secondary-container: "#EAE1FC"
    on-secondary-container: "#2E2344"
    tertiary: "#A84E36"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FCE4DA"
    on-tertiary-container: "#4A2016"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF6F0"
    on-background: "#2E2344"
    surface: "#FAF6F0"
    surface-dim: "#EAE3D8"
    surface-bright: "#FFFDF9"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5EFE6"
    surface-container: "#EFE8DD"
    surface-container-high: "#E7DFD3"
    surface-container-highest: "#DFD6C9"
    on-surface: "#2E2344"
    surface-variant: "#E8E0F0"
    on-surface-variant: "#61547A"
    outline: "#8B7FA3"
    outline-variant: "#E4DCEB"
    inverse-surface: "#2E2344"
    inverse-on-surface: "#FAF6F0"
    inverse-primary: "#7BD8B3"
    shadow: "#2E2344"
    scrim: "#2E2344"
  dark:
    primary: "#7BD8B3"
    on-primary: "#003828"
    primary-container: "#00513B"
    on-primary-container: "#97F5CF"
    secondary: "#D6C7F7"
    on-secondary: "#2E2344"
    secondary-container: "#433173"
    on-secondary-container: "#EAE1FC"
    tertiary: "#F7B199"
    on-tertiary: "#4A2016"
    tertiary-container: "#753227"
    on-tertiary-container: "#FCE4DA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#161221"
    on-background: "#F4EFFA"
    surface: "#161221"
    surface-dim: "#120E1B"
    surface-bright: "#2A233D"
    surface-container-lowest: "#100D18"
    surface-container-low: "#1E192C"
    surface-container: "#241F35"
    surface-container-high: "#2E2842"
    surface-container-highest: "#383150"
    on-surface: "#F4EFFA"
    surface-variant: "#383150"
    on-surface-variant: "#C7BED9"
    outline: "#9388A8"
    outline-variant: "#3E3654"
    inverse-surface: "#F4EFFA"
    inverse-on-surface: "#2E2344"
    inverse-primary: "#006C50"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Instrument Sans** brings crisp geometric clarity to headings and financial metrics, paired with **Plus Jakarta Sans** for friendly, legible body copy and **Red Hat Mono** for tabular figures and codes. All numeric financial values use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Instrument Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Instrument Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Instrument Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column fluid grid (`390px` target width) with `20px` horizontal page padding and a consistent `4px` / `8px` spacing rhythm. A persistent bottom navigation bar with 5 destinations (`Início`, `Meu dinheiro`, `Metas`, `Evolução`, `Aprender`) anchors the app shell, while `Perfil` is accessed from the top header.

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

Hierarchy relies on tonal contrast between the warm cream canvas (`surface`) and pure white cards (`surface-container-lowest`), supported by ultra-soft ambient shadows tinted with deep purple (`0 6px 20px rgba(46, 35, 68, 0.05)`) and subtle `1px` ghost borders (`outline-variant`). No heavy drop shadows or 3D effects.

## Shapes

Friendly, modern rounded geometry. Primary cards use `24px` (`lg`), inner tiles use `16px` (`DEFAULT`), and buttons, chips, avatars, and pills use `9999px` (`full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are light, responsive, and restrained—animating only `transform`, `opacity`, and color. Interactive presses feel immediate (`120ms`), while tab and card transitions decelerate smoothly (`240ms`).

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
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is written in Brazilian Portuguese with an encouraging, clear, and respectful tone suited for ages 12 to 21—never patronizing or overly technical. Use sentence case across headings, labels, and buttons. Action labels start with clear verbs ("Registrar entrada", "Criar nova meta", "Continuar trilha"). Currency always follows `R$ 1.234,56` formatting with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
