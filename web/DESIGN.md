# HORIZON — Design System & Editorial Direction

HORIZON is a calm, university-centered discovery space for meaningful friendships, study partnerships, and project collaborations. Every visual and verbal decision avoids dating-app urgency, numeric gamification, and diagnostic dashboards.

---

## 1. Visual Identity & Color Palette

The interface uses a warm, paper-inspired neutral surface palette paired with **one deliberate accent color** (Terracotta Clay) and accessible WCAG AA contrast across both light and dark modes (`color-scheme: light dark`).

### Light Mode ("Warm Linen Paper")
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAF7F2` | Page background |
| `--bg-surface` | `#FFFFFF` | Primary match & profile cards |
| `--bg-subtle` | `#F2ECE3` | Secondary panels, "What we've learned" sidebar, badges |
| `--border-hairline` | `#E4DDD2` | Card outlines, dividers |
| `--text-primary` | `#1F1A17` | Headings and primary reading copy (Contrast > 14:1 on canvas) |
| `--text-secondary` | `#5A524B` | Subtitles, metadata, gentle notes (Contrast > 6.4:1 on canvas) |
| `--text-muted` | `#756C63` | Captions and secondary labels (Contrast > 4.6:1 on canvas) |
| `--accent` | `#B34E32` | Primary CTAs, active selections, focus accents (White text contrast: 4.9:1) |
| `--accent-soft` | `#F6E6E0` | Active option highlights, soft pill backgrounds |
| `--status-warm` | `#2F6F5E` | Qualitative positive confirmation (Pine Sage) |
| `--status-caution` | `#9A5B13` | Locked / preliminary / notice callouts (Warm Ochre) |

### Dark Mode ("Quiet Evening Library")
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#151311` | Page background |
| `--bg-surface` | `#1E1B18` | Primary match & profile cards |
| `--bg-subtle` | `#28231F` | Secondary panels & sidebars |
| `--border-hairline` | `#352F2A` | Card outlines, dividers |
| `--text-primary` | `#F4EFE8` | Headings and primary reading copy (Contrast > 14:1) |
| `--text-secondary` | `#C2B9AE` | Subtitles & notes (Contrast > 8.1:1) |
| `--text-muted` | `#9D9388` | Captions (Contrast > 5.0:1) |
| `--accent` | `#E07A5F` | Primary CTAs & active controls (`#151311` text contrast: 6.1:1) |
| `--accent-soft` | `#33211B` | Active pill backgrounds |
| `--status-warm` | `#6FB59F` | Positive confirmations |
| `--status-caution` | `#E3A857` | Locked / preliminary notices |

---

## 2. Typography & Scale

Loaded via `next/font/google` with `display=swap`:
- **Display & Headings (`--font-serif`)**: `Fraunces` (soft, warm humanist serif) — weights `500`, `600`.
- **Body & Controls (`--font-sans`)**: `Plus Jakarta Sans` — weights `400`, `500`, `600`.

### Fluid Type Scale
- **Hero Display (`h1` landing)**: `clamp(2.25rem, 1.5rem + 2.5vw, 3.5rem)`, line-height `1.12`, tracking `-0.02em`
- **Page Heading (`h1` app)**: `clamp(1.75rem, 1.4rem + 1.2vw, 2.35rem)`, line-height `1.2`
- **Card / Section Heading (`h2`)**: `1.375rem` (`22px`), line-height `1.3`
- **Subheading (`h3`)**: `1.0625rem` (`17px`), line-height `1.4`, sans-semibold
- **Body Copy**: `1rem` (`16px`), line-height `1.6`, max measure `65ch`
- **Supporting / Microcopy**: `0.875rem` (`14px`), line-height `1.5`
- **Badges / Eyebrows**: `0.75rem` (`12px`), sentence-case or gentle tracking

---

## 3. Core Components & Layout

1. **Top Editorial Navigation**
   - Calm single-row bar with `HORIZON` wordmark, primary links (`Discover`, `Saved`, `My Profile`, `Settings`), theme toggle (`Light` / `Dark` / `System`), and signed-in student badge (`display_name`, campus).
   - Skip-to-content link as first focusable element; responsive mobile menu below `md`.
2. **Conversational Onboarding Shell**
   - Centered 2-column layout (`max-w-5xl`): Left `60%` holds one focused conversational prompt card at a time; Right `40%` holds **"What we've learned about you"** showing only topics the student actually shared (plus plain-language completeness feedback, never percentages).
   - Every optional step includes a clear **"Prefer not to say"** / **"Skip for now"** action.
   - The 16-item MBTI-style reflection uses an accessible 5-point labeled radio/slider control with the permanent disclaimer: *"HORIZON-developed reflection for conversational discovery — not an official Myers-Briggs instrument."*
3. **Hero Match Discovery Card**
   - Generous whitespace (`p-6 sm:p-8`, `rounded-2xl`), subtle shadow, `24px` vertical rhythm between sections.
   - Structured strictly from `MatchExplainer` fields:
     - **Headline** & student name + campus/department (no photos, no age, no gender)
     - **Shared Ground** (overlapping curiosities)
     - **Aligned Perspectives** (shared values & approach)
     - **Complementary Dynamics & Differences Worth Exploring** (balanced traits + honest differences)
     - **Practical Readiness** (schedule & communication preferences)
     - **A Lesson They Chose to Share** (only shown when consented & permitted)
     - **Thoughtful Conversation Starters** with one-click **Copy** button (live `aria-live="polite"` feedback)
     - **How much we know** gentle qualitative note in words (no numbers or percentages)
     - Actions: **Save match** / **Saved** toggle
4. **States Across Every Route**
   - **Loading**: Calm paper skeleton cards with `aria-busy="true"`.
   - **Empty**: Warm guidance + single next action (e.g., completing profile or running discovery).
   - **Error**: Accessible `role="alert"` inline banner with plain-language recovery action.
   - **Locked (2-discovery limit reached)**: Clear editorial card showing `2 of 2 discoveries used`, the exact 1-year unlock date, and quick links to review saved discovery cards and saved matches.

---

## 4. Motion Principles

- Built with Framer Motion, **only** animating `opacity` and `transform` (`y: 10 -> 0`, `duration: 0.28s`, `ease: [0.22, 1, 0.36, 1]`).
- Top-3 discovery reveal uses a gentle `90ms` stagger between cards.
- Globally honors `prefers-reduced-motion`: wraps app in Framer Motion `<MotionConfig reducedMotion="user">` and falls back to instant static opacity transitions.

---

## 5. Tone of Voice & Copy Rules

### Do
- Speak like a thoughtful campus peer or advisor: warm, unhurried, honest, specific.
- Emphasize privacy, mutual intent, and conversation over passive browsing.
- Clearly label demo behaviors ("Demo mode: use verification code 123456 — no email is sent").

### Do Not
- **Never** display numeric scores, percentages (`89%`), match rates, ranks (`#1`), or progress bars that imply a score.
- **Never** use algorithmic or clinical jargon in user-facing copy: avoid *"vectors"*, *"dimensions"*, *"weights"*, *"AI"*, *"LLM"*, *"neural"*, *"algorithmic score"*, *"confidence 0.72"*.
- **Never** invent traits or summarize things the student skipped.

### Example Microcopy
- **Landing Hero**: *"Find the people on campus you'll actually click with — without photos, swipes, or popularity contests."*
- **Onboarding Welcome**: *"Take a few quiet minutes to tell us what matters to you. You can skip anything personal and change it anytime."*
- **Plain-language Completion**: *"You have shared enough to begin discovering matches. Sharing a couple of personal values or how you recharge under stress will help us explain why someone fits."*
- **Discovery Confirmation**: *"You have 2 discovery opportunities for the year — this will use 1 of 2. Your top matches will stay saved so you can revisit them anytime."*
- **Locked State**: *"You've used both of your discoveries for now. Your saved matches remain yours to revisit, and your next discovery opens on December 16, 2027."*
- **How Much We Know (High / Moderate / Preliminary)**:
  - High: *"Based on rich shared reflection from both of you."*
  - Moderate: *"Based on partial reflection so far; a real conversation will tell you much more."*
  - Preliminary: *"Based on limited information so far, because several sections were kept private."*
