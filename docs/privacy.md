# Privacy & Consent Model

HORIZON intentionally separates what exists **In the Demo Sandbox** today from what is **Planned** for a real campus deployment.

## In the Demo (Current Code)

- **Zero accounts, zero backend DB:** No emails, passwords, phone numbers, genders, or profile photos are collected anywhere in the data model (`StudentProfile` in `src/types/horizon.ts`). All 31 profiles are fictional.
- **Browser `sessionStorage` only:** Demo state (`horizon-demo-session-v1`) lives in `sessionStorage` and wipes automatically on tab close, **"Reset demo"**, **"Switch"**, or after 20 minutes of inactivity (with a 30-second countdown notice in `IdleResetManager.tsx`). Zero cookies or `localStorage` entries are written.
- **Zero third-party trackers or external asset beacons:** Analytics are omitted and typography is self-hosted locally via Fontsource.
- **Private by default (`matching_only`):** Every Act 2 insight and stance starts as *Used for matching only*. Unless a student flips an item to *Can be quoted to a match* (`quotable`), match explanations use neutral paraphrases tagged `from private answers` instead of displaying verbatim personal quotes (`resolveConsentField` + `engineAssessments.test.ts` #5).
- **Sensitive-topic & crisis guardrails:** Both scripted logic (`detectCrisisSignal`) and `api/guide` stop assessment immediately on crisis language without storing profile traits, and server sanitization strips sensitive medical/religious/political inferences absent from the user's words.
- **Server logs without personal text:** `src/server/httpGuard.ts` emits only route name, HTTP status, outcome reason, provider name, and latency ms—never user messages or API keys.

## Planned for Production (Not Implemented)

- Verified `.edu` university email sign-in and campus federation.
- Authenticated database storage with user-triggered data export and full account deletion.
- Real student-to-student end-to-end communication after mutual confirmation.
- Server-backed persistence of annual two-discovery cycle timestamps.
