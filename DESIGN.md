# Design Brief

## Direction

Electric Precision — enterprise EV charging dashboard with brutalist dark theme and electric green accents for high-signal interactive states.

## Tone

Minimalist, no-nonsense, technically refined — inspired by Tesla dashboards, ChargePoint admin, and Stripe. Zero decoration, surgical precision, high information density.

## Differentiation

Electric green energy pulse on primary actions; minimal 1px borders instead of shadows; table-centric layout with real-time status indicators.

## Color Palette

| Token              | OKLCH        | Role                              |
| ------------------ | ------------ | --------------------------------- |
| background         | 0.145 0.0 0  | Deep charcoal base                |
| foreground         | 0.93 0.0 0   | Near-white text                   |
| card               | 0.18 0.0 0   | Subtle elevated surface           |
| primary            | 0.7 0.22 180 | Electric cyan-green accent        |
| destructive        | 0.55 0.22 25 | Red for alerts/delete             |
| chart-1            | 0.7 0.22 180 | Primary chart color (green)       |
| chart-2            | 0.65 0.18 145| Secondary chart (teal)            |
| chart-3            | 0.55 0.2 25  | Tertiary chart (red)              |

## Typography

- Display: Space Grotesk — technical, geometric, headings and dashboard labels
- Body: DM Sans — clean, neutral, readable at all sizes
- Mono: Geist Mono — code and metrics
- Scale: h1 `text-4xl font-bold tracking-tight`, h2 `text-2xl font-semibold`, labels `text-sm font-medium uppercase tracking-widest`, body `text-base`

## Elevation & Depth

Surfaces layered via background value and 1px border only; no box shadows except subtle elevated card (1px border + 4px dark shadow for card hover).

## Structural Zones

| Zone      | Background      | Border           | Notes                                |
| --------- | --------------- | ---------------- | ------------------------------------ |
| Sidebar   | 0.18 0.0 0      | 1px right border | Collapsible nav, high-contrast text |
| Header    | 0.145 0.0 0     | 1px bottom       | Search, profile dropdown             |
| Content   | 0.145 0.0 0     | —                | Main scrollable area                 |
| Cards     | 0.18 0.0 0      | 1px border       | Data containers, KPI boxes           |
| Tables    | 0.18 0.0 0      | 1px header + row | Striped rows (0.18/0.16 alternate)  |

## Spacing & Rhythm

4px baseline grid: gutter 4px, section gaps 24px, KPI grid 16px, card padding 20px, table cell padding 12px.

## Component Patterns

- Buttons: Primary (bg-primary, text-foreground, hover pulse), Secondary (bg-secondary, border outline), Destructive (bg-destructive)
- Cards: 0.18 bg, 1px border, 4px radius, no shadow on default (add on hover)
- Badges: Inline with status (Online=green, Offline=muted, Fault=red), 12px radius pill
- Tables: Striped rows, sticky header, 1px cell borders, hover row highlight to 0.22 lightness

## Motion

- Entrance: Fade-in 0.3s on page load, slide-in from left 0.2s for modals
- Hover: Pulse-accent animation (opacity fade) on primary buttons, background shift to 0.2 lightness on table rows
- Transitions: All cubic-bezier(0.4, 0, 0.2, 1) 0.3s for state changes

## Constraints

- No shadows except elevated card state
- No gradients or transparency effects
- Minimal radii (4px cards, 0px tables, 12px buttons)
- Monochrome base with single accent hue (180° cyan-green)
- Lucide React icons, 20px default size

## Signature Detail

Electric green pulse on interactive primary elements (buttons, status indicators) — a subtle animation that signals energy and real-time data flow.

