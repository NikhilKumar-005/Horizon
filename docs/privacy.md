# Privacy, Security & Consent Model

HORIZON intentionally separates what exists **In the Demo** today from what is **Planned** for a real campus deployment.

## In the Demo (Current Code)

- **Zero accounts, zero persistence, zero databases:** Neither the React frontend nor the FastAPI backend stores user profiles or conversations. All 31 profiles in `backend/data/seed_students.json` are fictional.
- **No sensitive-attribute fields:** `StudentProfile` (`backend/schemas/student.py`, `extra="forbid"`) explicitly rejects `gender` and `photo` fields. Crisis language triggers the care flow without creating any profile signals.
- **Browser `sessionStorage` only:** Session state (`horizon-demo-session-v1`) clears on tab close, **"Reset demo"**, **"Switch"**, or after 20 minutes of inactivity. Zero cookies or `localStorage` entries are written.
- **Private by default (`matching_only`):** Every Act 2 insight and stance defaults to *Used for matching only*. Unless toggled to `quotable`, match explanations display neutral paraphrases tagged `from private answers` instead of verbatim quotes.
- **Zero-text backend logging:** `backend/core/logging.py` and `app/main.py` log only request ID, method, route, status code, latency ms, and coarse counts — never user answers, message text, or profile payloads.
- **API hardening (`backend/app/main.py`):**
  - Analysis endpoints (`POST /v1/analyze`, `POST /v1/match`, `POST /v1/whatif`) accept `POST` only with strict Pydantic validation (`extra="forbid"` where appropriate) and a `128 KB` body cap.
  - Strict CORS (`ALLOWED_ORIGINS`), sliding-window per-IP rate limiting (`RATE_LIMIT_PER_MINUTE`), `4.0s` request timeout, security headers, and generic sanitized error messages.
  - Public API responses never include numeric compatibility scores or percentages (enforced recursively by `backend/tests/test_api.py`).
- **Precomputed offline snapshots:** `public/demo-data/personas/*.json` contains only fictional sandbox outputs for the 6 seeded personas so judges can explore with the backend OFF.

## Planned for Production (Not Implemented)

- Verified `.edu` university email sign-in and campus federation.
- Authenticated database storage with user-triggered data export and full account deletion.
- Real consent-gated student-to-student messaging after mutual confirmation.
- Server-backed persistence of annual two-discovery cycle timestamps.
