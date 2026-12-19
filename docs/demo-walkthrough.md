# 2-Minute Judge & Evaluator Walkthrough

Follow this script locally (`npm run dev`) or on a Vercel deployment—no API keys are required because offline scripted fallbacks cover the Guide and match chat.

1. **Landing Overview (`/`):**
   - Scroll briefly from Night to Sunrise to see the problem framing, the *"Your words, not a score"* split, six-stage engine diagram, interactive *"What If…"* preview, and honest **In the demo vs Planned** table.
   - Click **Try the live demo** (or pick any persona in Section 08).
2. **Account Picker & Safeguard (`/demo` -> `/demo/discover`):**
   - Enable **Judge mode** in the top bar (toggles guided walkthrough tips and inspection drawers).
   - Enter as **Sam (just joined)** to observe the **low-evidence safeguard** (*"We need to know you a little better"*). Notice Sam spends zero discovery suns. Use **"Quick-complete Sam"** or switch accounts to **Aarav**.
   - As **Aarav**, view 3 diverse matches (*Shared Ground*, *Complementary Dynamics*, *Practical Fit*) with zero percentage numbers.
3. **3-Act Assessment (`/demo/onboarding`):**
   - **Act 1:** Complete the 20-situation MBTI-style sketch (try *"It depends"* on one item) and click **Not quite** on any axis to flag a dispute.
   - **Act 2:** With Judge mode enabled, click **Autofill a sample conversation** to watch insight extraction, verbatim quote attachment, cross-checks, and Stance Cards populate live in the *"What I’m understanding"* constellation panel.
   - **Act 3:** Toggle visibility between *Used for matching only* and *Can be quoted to a match*, then confirm via `<ConfirmDialog />`.
4. **Match Explanation, Under-the-Hood & What-If Lab (`/demo/match/:id`):**
   - Switch through all 5 tabs and inspect `"from your answers"` proof chips.
   - Open **Under the hood · 6 stages** (Judge mode) to inspect qualitative stage status and dot meters.
   - In the **What-If Lab**, switch **How do you handle heavy stress?** to *Talk stress through aloud*, apply via modal, and watch the live Top-3 order shift with a plain-English diff reason.
5. **Hold-to-Confirm, 2-Discovery Lock & Simulated Chat (`/demo/discover`, `/demo/chat/:id`):**
   - Click **Use 2nd discovery sun**, press & hold **Hold to discover** for 1.2s to trigger the **12-month lock banner** (*"Your next discovery opens in 12 months"*), then use **Demo only: reset my account** to restore.
   - Open chat with any match, tap a starter chip, and send messages to see `/api/chat` (or offline scripted replies).
