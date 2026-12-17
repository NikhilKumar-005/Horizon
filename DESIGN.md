---
name: HORIZON
description: Explainable university compatibility-matching platform derived from the #00BBFF + #2B2B2B geometric H monogram
colors:
  brand-cyan: "#00bbff"
  brand-cyan-hover: "#00aae8"
  brand-charcoal: "#2b2b2b"
  ink-strong: "#161a1d"
  light-canvas: "#f5f8f9"
  light-surface: "#fbfdfe"
  light-subtle: "#e8eef2"
  light-cyan-tint: "#dff2fb"
  light-border: "#d6dce0"
  light-ink-secondary: "#4e555a"
  light-ink-muted: "#646c70"
  light-accent-ink: "#046b91"
  light-success: "#1b6d41"
  light-warning: "#936000"
  light-error: "#b3282c"
  dark-canvas: "#101213"
  dark-surface: "#181b1d"
  dark-subtle: "#222629"
  dark-cyan-tint: "#092736"
  dark-border: "#2f3436"
  dark-ink-primary: "#ebeef1"
  dark-ink-secondary: "#adb4b8"
  dark-ink-muted: "#8a9297"
  dark-accent-ink: "#57c8ff"
  dark-success: "#5dc788"
  dark-warning: "#ebb353"
  dark-error: "#f77575"
typography:
  display:
    fontFamily: "\"Bricolage Grotesque\", system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  heading:
    fontFamily: "\"Bricolage Grotesque\", system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Bricolage Grotesque\", system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "\"Hanken Grotesk\", system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "\"Hanken Grotesk\", system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.005em"
  data:
    fontFamily: "\"Hanken Grotesk\", system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0em"
    fontFeature: "\"tnum\" 1"
rounded:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "20px"
  pill: "9999px"
spacing:
  unit: "4px"
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  6: "24px"
  8: "32px"
  12: "48px"
  16: "64px"
components:
  button-primary:
    backgroundColor: "{colors.brand-cyan}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.brand-cyan-hover}"
  button-secondary:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.brand-charcoal}"
    rounded: "{rounded.sm}"
    padding: "11px 18px"
    height: "44px"
  match-card:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.brand-charcoal}"
    rounded: "{rounded.lg}"
    padding: "28px"
---

# Design System: HORIZON

## Overview

**Creative North Star: "The Campus Field Monograph"**

HORIZON looks like a high-clarity academic monograph meets a calm student discovery instrument. Derived directly from the geometric `"H"` + drop-pin logo (`Assets/Vector.svg`), its visual language pairs crisp structural ink (`#2B2B2B`) and restrained electric cyan (`#00BBFF`) across cool mineral paper surfaces in Light Mode and matte graphite charcoal in Dark Mode. Every layout privileges scannable explainability over visual noise.

Confirmed visual rejections:
- Warm beige/cream paper with Fraunces editorial clichés (`#FAF7F2`) and burnt-rust themes.
- Dark neon cyan+violet gradient glow dashboards (`/lab` legacy aesthetic).
- Generic SaaS landing tropes: eyebrow pills above headlines, 3-column square icon-tile cards, nested cards inside cards, single-edge stripe borders (`border-l-4` / `::before` accent rails), pure `#000000` / `#FFFFFF`, and emoji icons.

## Colors

All colors derive in OKLCH from HORIZON's two canonical brand anchors—Electric Cyan `#00BBFF` (`oklch(0.746 0.156 233.8)`) and Charcoal Ink `#2B2B2B` (`oklch(0.289 0 0)`)—using cool cyan-tinted neutrals (`hue ~234deg`, low chroma `0.002-0.012`) so neutral chrome belongs cleanly to the mark without flooding the page. Cyan is rationed strictly to primary CTA surfaces, active navigation/selection states, focus rings, and score/factor signal fills.

**The Cyan Contrast Rule.** Pure white text on `#00BBFF` achieves only 2.20:1 contrast and fails WCAG AA. Any filled `#00BBFF` surface MUST carry dark ink (`#161A1D` = 7.96:1 AAA, or brand `#2B2B2B` = 6.44:1 AA). For text links and small badges on light surfaces, use Accent Ink `oklch(0.495 0.095 234)` (`#046b91`, 5.9:1 on surface); on dark surfaces use soft cyan `oklch(0.790 0.130 234)` (`#57c8ff`, 9.16:1).

### Light Mode Tokens (`:root`)
- `--bg-canvas`: `oklch(0.976 0.004 234)` (`#f5f8f9`) — page canvas; mineral off-white paper.
- `--bg-surface`: `oklch(0.992 0.002 234)` (`#fbfdfe`) — elevated sheets and match cards.
- `--bg-subtle`: `oklch(0.946 0.008 234)` (`#e8eef2`) — secondary panels, inputs, tag wells.
- `--bg-tint-cyan`: `oklch(0.945 0.024 234)` (`#dff2fb`) — selected pills and soft focus tints.
- `--border-subtle`: `oklch(0.892 0.008 234)` (`#d6dce0`) — hairline dividers and card bounds.
- `--border-strong`: `oklch(0.765 0.012 234)` (`#acb4b9`) — active input bounds and controls.
- `--ink-strong`: `oklch(0.215 0.008 234)` (`#161a1d`) — headings and text on `#00BBFF`.
- `--ink-primary`: `oklch(0.289 0 0)` (`#2b2b2b`) — canonical body copy (13.27:1 on canvas).
- `--ink-secondary`: `oklch(0.445 0.012 234)` (`#4e555a`) — descriptions (7.43:1 on surface).
- `--ink-muted`: `oklch(0.525 0.012 234)` (`#646c70`) — captions and metadata (5.25:1 on surface).
- `--accent`: `oklch(0.746 0.156 233.8)` (`#00bbff`) — primary buttons, focus highlights, data bars.
- `--accent-hover`: `oklch(0.695 0.145 233.8)` (`#00aae8`) — hover fill for primary actions.
- `--accent-ink`: `oklch(0.495 0.095 234)` (`#046b91`) — cyan text & links on light backgrounds (5.9:1).
- `--success-ink` / `--success-bg`: `oklch(0.475 0.105 155)` / `oklch(0.945 0.030 155)` (5.45:1).
- `--warning-ink` / `--warning-bg`: `oklch(0.515 0.105 72)` / `oklch(0.955 0.032 75)` (>= 4.8:1).
- `--error-ink` / `--error-bg`: `oklch(0.505 0.175 25)` / `oklch(0.950 0.020 25)` (5.51:1).

### Dark Mode Tokens (`.dark`)
Designed explicitly around matte graphite surfaces derived from `#2B2B2B` rather than mechanical lightness inversion or neon-navy themes:
- `--bg-canvas`: `oklch(0.180 0.005 234)` (`#101213`) — main dark field.
- `--bg-surface`: `oklch(0.220 0.006 234)` (`#181b1d`) — elevated cards and dialogs.
- `--bg-subtle`: `oklch(0.265 0.008 234)` (`#222629`) — inputs, nested regions, hover wells.
- `--bg-tint-cyan`: `oklch(0.260 0.045 234)` (`#092736`) — selected option fills.
- `--border-subtle`: `oklch(0.320 0.008 234)` (`#2f3436`) — crisp card edges.
- `--border-strong`: `oklch(0.440 0.012 234)` (`#4c5458`) — focused control outlines.
- `--ink-primary`: `oklch(0.948 0.005 234)` (`#ebeef1`) — main dark-theme text (16.13:1 on canvas).
- `--ink-secondary`: `oklch(0.765 0.010 234)` (`#adb4b8`) — secondary copy (8.24:1 on surface).
- `--ink-muted`: `oklch(0.655 0.012 234)` (`#8a9297`) — captions/meta (5.47:1 on surface).
- `--accent`: `oklch(0.746 0.156 233.8)` (`#00bbff`) with `#161a1d` dark button ink (7.96:1).
- `--accent-ink`: `oklch(0.790 0.130 234)` (`#57c8ff`) — interactive cyan text in dark mode (9.16:1).
- `--success-ink` / `--warning-ink` / `--error-ink`: `oklch(0.750 0.135 155)`, `oklch(0.800 0.130 78)`, `oklch(0.715 0.160 22)` paired with low-chroma dark wells (`>= 5.7:1`).

## Typography

- **Display & Headings:** `Bricolage Grotesque` (`--font-display`, weights `500`, `600`, `700`)
- **UI & Body:** `Hanken Grotesk` (`--font-sans`, weights `400`, `500`, `600`, `700`)
- **Monospace / Telemetry:** `JetBrains Mono` (`--font-mono`, weights `400`, `500`, `600`, used strictly for verification code `123456`, tabular lab telemetry, and mode codes)

Rationale:
1. Both `Bricolage Grotesque` and `Hanken Grotesk` sit completely outside overused AI typography defaults (Fraunces, Plus Jakarta Sans, Inter, Space Grotesk, Geist, DM Sans).
2. `Bricolage Grotesque` matches the geometric confidence and warm ink-trap personality of `Assets/Vector.svg` without pretentious serif display drama.
3. `Hanken Grotesk` offers wide apertures, high legibility at `14px-16px`, full `latin-ext` + `vietnamese` glyph support (preventing clipped diacritics on international student names), and crisp tabular numerals (`font-variant-numeric: tabular-nums`) for scores (`84%`), counts (`1 of 2`), and progress readouts.

### Modular Type Scale & Rules
- `display`: `clamp(2.125rem, 3.6vw, 2.75rem)` (`34px -> 44px`), weight `600`, tracking `-0.025em`, `text-wrap: balance`.
- `h1` (App pages): `1.875rem` (`30px`) mobile / `2.25rem` (`36px`) desktop (`1.375rem` compact lab utility header), weight `600`, tracking `-0.022em`, `text-wrap: balance`.
- `h2` (Section): `1.375rem` (`22px`), weight `600`, tracking `-0.015em`.
- `h3` (Card/group): `1.125rem` (`18px`), weight `600`, tracking `-0.01em`.
- `body`: `1rem` (`16px` floor on all viewports; `0.9375rem` / `15px` dense lab selects & secondary summaries; inputs `>= 16px` to prevent mobile Safari focus zoom), line-height `1.6`, `max-width: 65ch` for prose, `text-wrap: pretty`.
- `small` / `label`: `0.875rem` (`14px`), weight `500`.
- `caption` / `meta`: `0.8125rem` (`13px`) — minimum caption size across `/web` and `/lab`, avoiding tiny `10px` uppercase labels.
- **No eyebrows/kickers:** Headings stand on their own without `01 / 02` prefixes or pill tags above titles.

## Layout & Spacing

- **4px base rhythm** (`4, 8, 12, 16, 24, 32, 48, 64`), prioritizing tight proximity inside groups (`8px-12px`), clear separation between distinct sections (`32px-48px`), and more space above headings than below them.
- **Containers:** App shell `max-w-5xl` (`1024px`) with `scrollbar-gutter: stable` so modals/scrolling never shift horizontal center. Mobile-first responsive rules verified at `375px`, `768px`, and `1440px` with zero horizontal overflow (`scrollWidth === innerWidth`).
- **One primary action per view:** Hierarchy stays unmistakable (`Sign in`, `Continue`, `Run discovery`), avoiding competing button rows or equal-weight card grids.
- **No nested cards inside cards:** Use surface divider hairlines, subtle background bands (`--bg-subtle`), or spacing to structure sections within match cards and profile groups rather than double-boxing containers.

## Elevation & Depth

- Restrained, tactile surfaces built primarily on `1px solid var(--border-subtle)` + subtle offset multi-stop neutral shadows (`0 1px 2px oklch(0.2 0.01 234 / 0.05), 0 8px 24px -6px oklch(0.2 0.01 234 / 0.06)`).
- **Zero colored neon glows:** Never apply `box-shadow` with cyan/violet halo spreads, even on dark mode or primary buttons.
- Active/popovers use crisp higher-elevation surface tokens plus `backdrop-filter` only when overlying scrollable chrome.

## Shapes & Brand Mark Rules

- **Logo-Derived Radius System:** Derived directly from the outer corner radius of `Assets/Vector.svg` (`11px` at `82x96` scale):
  - `--radius-xs`: `6px` (chips, compact switches, inline tags)
  - `--radius-sm`: `10px` (buttons, inputs, nav items — mirrors logo shoulder radius)
  - `--radius-md`: `14px` (nested summary panels, callouts)
  - `--radius-lg`: `20px` (primary cards, onboarding frame, dialogs)
- **Logo Integrity:** Render `Assets/Vector.svg` verbatim (`viewBox="0 0 82 96"`) via a dedicated `<BrandMark />` React component and generated static SVG/PNG favicon set (`/favicon.ico`, `/icon.svg`, `/apple-icon.png`). Never invert `#00BBFF`, stretch aspect ratios (`1:1.17`), clip corners, or place on low-contrast cyan backgrounds; in Dark Mode where the `#2B2B2B` drop-pin internal paths would merge into dark headers, seat the mark cleanly inside a light mineral emblem chip (`#f5f8f9`) or crisp light border backing rather than recoloring SVG strokes/fills.

## Motion Choreography (Emil Kowalski Standards)

- Custom easings in `globals.css`:
  - `--ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)` (entrances, popovers, dropdowns)
  - `--ease-in-out`: `cubic-bezier(0.77, 0, 0.175, 1)` (on-screen layout/panel transitions)
- **Budgets:** Button press `scale(0.97)` (`120ms var(--ease-out)`), controls/dropdowns `160-220ms`, modals/dialogs `220-280ms`, rare Top-3 match card reveal non-uniform stagger (`0ms -> 70ms -> 120ms`, `<= 300ms` total).
- **No animation on high-frequency or keyboard UI:** Tabs, nav clicks, typing, filter toggles, and checkbox/switch toggles snap cleanly without entrance stagger.
- **No `scale(0)` and no `ease-in`:** Entrances begin at `scale(0.96)` + `opacity: 0` with transform-origin set appropriately; GPU-composited `transform` and `opacity` only (`transition: all` is banned).
- **Touch & Reduced Motion:** Gate all `:hover` lift/tint rules behind `@media (hover: hover) and (pointer: fine)`; add `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent`; collapse spatial movement and stagger delays under `@media (prefers-reduced-motion: reduce)` while keeping meaningful opacity/color feedback intact.

## Components

- **BrandMark & Loading / Empty States:** Uses the canonical `Vector.svg` mark with skeleton placeholders (shimmer-free pulsing surface tones, no spinners inside content layouts) and explanatory next actions.
- **Buttons:** Min height `44px` on touch/mobile (`>= 38px` desktop controls, `>= 24px` all targets), tabular-nums where numeric counts appear, crisp focus ring (`2px solid var(--accent-ink)` with `2px` canvas offset), `:active` press scale `0.97`.
- **Match Card & Explainability Architecture:** On `/web`, match cards show strictly qualitative compatibility (never numeric percentages or ranks): a qualitative fit tier, top 2–3 reasons immediately visible without expansion, qualitative factor balance bars (e.g. Interests, Values, Complementary Fit, Practical Readiness derived purely from verified qualitative bullets/readiness fields), and progressive disclosure (`<details>` / expandable drawer) for differences, life lessons, and copyable conversation starters. Never nest cards inside cards or use left/top stripe pseudo-bars. On `/lab`, diagnostics display whole-number percentages (`84%`, never decimals), factor bars/rings, what-helped vs. what-hurt evidence, and a naive keyword-overlap comparison.
- **Inputs, Sliders & Switches:** Labels persistent above fields (`>= 16px` input font size), inline error messages specifying cause + recovery, switch hit targets padded to `>= 24x24px` (`44px` on touch rows).

## Do's and Don'ts

### Do:
- **Do** keep dark ink (`#2B2B2B` or `#161A1D`) on every `#00BBFF` surface (`>= 6.44:1`).
- **Do** enforce `min-width: 0` and `overflow-wrap: anywhere` on flex/grid containers holding long student names (`Aleksandra Wiśniewska-Kowalczyk`), hyphenated compounds, or university emails.
- **Do** use `scrollbar-gutter: stable` and skeletons matching final card height to prevent layout shifts (CLS `< 0.1`).
- **Do** give every empty, loading, error, locked (`1 year unlock`), and 0-match state a designed, honest screen with recovery navigation.

### Don't:
- **Don't** put `#FFFFFF` text on `#00BBFF`, or muted gray text on tinted cyan panels.
- **Don't** animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`) or write `transition: all`.
- **Don't** ship generic `border-l-4` accent stripes, purple gradients, `Fraunces`/`Plus Jakarta Sans`/`Inter`, eyebrow kickers, or emoji icons.
- **Don't** ship raw decimals (`84.3172%`) or naive string slicing (`name[0]`) that corrupts suffixes/CJK/emoji initials (`Intl.Segmenter` + grapheme-safe fallbacks instead).
