# Signal Engine Specification (`backend/engine/signals/`)

HORIZON uses a deterministic, transparent, **English + student slang** rule engine built on spaCy (`en_core_web_sm`, NER disabled). No Hinglish features, no LLMs, and no emotion or sentiment scores are used.

## Design Guarantees

1. **No emotion/sentiment scoring:** Only observable behavioural markers are tracked (`maturity`).
2. **Evidence attached to every signal:** `Signal(dimension, value, strength, quote, start, end, rule_id, answer_id)` where `text[start:end] == quote`.
3. **Corroboration rules:** 2+ independent answers -> `established`; 1 answer -> `emerging`; contradicting signals -> `mixed` (emits a Guide follow-up prompt; user corrections always win).
4. **Fairness by construction:** Confidence depends on distinct corroborated signals, never word count, eloquence, or style. Names, pronouns, and cities are ignored (verified in `backend/tests/test_fairness_and_safety.py`).
5. **Qualitative bands only in UI:** Public API payloads expose `strong | moderate | weak | insufficient` and never numeric scores or percentages.
6. **Crisis safety isolation:** Crisis phrases route immediately to the care flow and emit zero personality signals.
7. **MBTI as a weak prior:** Act 1 tendencies act only as weak priors and tiebreakers; disputed axes are down-weighted.

## Structured Instruments (`backend/data/instruments/scenarios.json`)

12 original student situational-judgment scenarios (`sc-01`–`sc-12`) across 8 domains, with 4 forced-choice options each (`48` total) mapped deterministically to signal values + optional `collaborationRole` (`coordinator`, `builder`, `mediator`, `explorer`) and an optional `"why?"` free-text prompt.

## Taxonomy Definitions (6 Dimensions, 37 Values)

### `coping` (6 values)
- **`alone-first`:** Needs solo quiet decompression to settle thoughts before engaging.
  - *"When exam pressure hits, I put on headphones and walk alone first."*
  - *"Give me twenty quiet minutes before asking how the viva went."*
  - *"Talking right when rattled makes me freeze, so I decompress solo first."*
- **`talk-it-through`:** Processes pressure out loud with a trusted peer to untangle tangled thoughts.
  - *"Calling a friend helps me hear what I actually think while talking it out."*
  - *"Venting over coffee resets my head faster than brooding alone."*
  - *"I clarify my next step by bouncing messy thoughts off someone close."*
- **`action-first`:** Lowers acute stress by tackling one small, concrete task immediately.
  - *"When finals panic spikes, I tidy my desk and fix one concrete bug."*
  - *"Doing one practical task beats staring at a ceiling worrying."*
  - *"Shipping a tiny overdue email drops my overwhelm right away."*
- **`distraction`:** Steps briefly into movement, cooking, or music to reset mental perspective.
  - *"After brutal critique, I play pickup basketball so my loop shuts off."*
  - *"Cooking dinner or watching a comedy gives distance to return fresh."*
  - *"Two hours away from screens resets focus better than staring longer."*
- **`planning`:** Calms stress by sorting ambiguity into clear checklists or fallback steps.
  - *"Writing every deliverable into a checklist makes the week manageable."*
  - *"I handle chaos by sorting urgent tasks today from Friday tasks."*
  - *"Outlining Plan A and Plan B takes tension out of waiting."*
- **`seeks-support-later`:** Settles initial emotion privately first, then welcomes calm company afterward.
  - *"I process the first wave solo, then text a friend the next afternoon."*
  - *"Let me absorb tonight and check in with me tomorrow once settled."*
  - *"After journaling alone, I am ready to talk options together."*

### `communication` (6 values)
- **`direct`:** Shares thoughts and critique plainly without heavy diplomatic cushioning.
  - *"Tell me straight if a slide is weak rather than hinting around it."*
  - *"I prefer a clear no today over hesitant silence for three days."*
  - *"Plain candor saves us from guessing what the other meant."*
- **`gentle`:** Prioritizes warm framing and tact so honest feedback lands constructively.
  - *"Start with what holds together before critiquing rough drafts."*
  - *"Warm tone makes it easier for me to stay open during tough notes."*
  - *"You can disagree firmly while keeping delivery kind."*
- **`detailed`:** Prefers full reasoning, background context, and concrete examples.
  - *"Include full context on why the architecture changed, not one line."*
  - *"I send voice notes with full backstory so nothing feels ambiguous."*
  - *"Context prevents misunderstandings better than terse pings."*
- **`brief`:** Favors concise bullet updates and low-noise check-ins between obligations.
  - *"Send three brief bullets and the blocker we need to clear."*
  - *"Walls of text during lab weeks overwhelm me—keep updates short."*
  - *"A crisp summary beats a thirty-minute status call."*
- **`written-first`:** Clarifies nuanced points in text or written notes prior to live calls.
  - *"Drop an agenda in chat first so I can think before meeting."*
  - *"Typing a note helps me phrase sensitive points thoughtfully."*
  - *"Async docs fit cleanly around tight studio schedules."*
- **`in-person-first`:** Prefers live conversation and voice tone to avoid misread text nuance.
  - *"Five minutes talking face to face beats forty texting bubbles."*
  - *"Hard conversations derail in group chat—let us talk over coffee."*
  - *"Reading tone in person stops tiny bumps from escalating."*

### `conflict` (5 values)
- **`confront-early`:** Names friction promptly so small misunderstandings never quietly solidify.
  - *"If teammates drift out of sync, I name it early in week two."*
  - *"Leaving weird tension hanging feels heavier than ten honest minutes."*
  - *"I bring up crossed wires right after section while memory is fresh."*
- **`cool-off-then-talk`:** Takes a short cooling window before returning calmly to resolve disagreement.
  - *"When tempers spike, I pause for an hour and revisit tonight."*
  - *"I sleep on heated texts once, then talk cleanly the next morning."*
  - *"A brief breather prevents regrettable sharpness during deadlock."*
- **`avoid`:** Steps back from confrontation or absorbs minor friction when stakes feel low.
  - *"If it is minor, I avoid arguing and absorb the small chore myself."*
  - *"Public group-chat debates make me go quiet till irritation fades."*
  - *"I pull back briefly when conflict spikes without clear upside."*
- **`mediate`:** Surfaces what competing viewpoints protect and bridges common intent.
  - *"When club leads clash, I translate both worries into plain terms."*
  - *"I bridge between speed urgency and craft polish cleanly."*
  - *"Asking what outcome both sides need lowers emotional heat."*
- **`compromise`:** Seeks rapid, balanced middle ground and concrete trade-offs to move ahead.
  - *"We keep your framing on section one and run my chart in section two."*
  - *"Splitting the difference keeps capstone progress unstuck."*
  - *"A workable middle trade today beats waiting for unanimity."*

### `orientation` (3 values)
- **`planning`:** Feels grounded by advance schedules, checkpoints, and clear sequencing.
  - *"I block my whole study week on Sunday so classes stay steady."*
  - *"Knowing train times and dinner slots before trips calms me down."*
  - *"Setting internal buffers three days ahead keeps quality intact."*
- **`adapting`:** Stays energized by room to improvise, pivot with evidence, and stay loose.
  - *"Over-scheduling a Saturday kills half the fun of exploring."*
  - *"Once goals feel clear, I adapt day by day as things emerge."*
  - *"Pivoting mid-stream toward a better hunch energizes me."*
- **`mixed`:** Plans tightly around shared deadlines while keeping personal space fluid.
  - *"Firm milestones on sprints, while club weekends stay unscheduled."*
  - *"Set the submission buffer early, keep daily craft flexible inside it."*
  - *"I switch modes cleanly between exam blocks and studio evenings."*

### `reasoning` (11 values + `multiple-or-unclear`)
- **`fairness`:** Weighs choices by whether rules, effort, and credit apply equally to all.
  - *"Everyone should pull the same weight on a graded group project."*
  - *"Using the same standard even for close friends keeps things equitable."*
  - *"Rotating tedious lab cleanup duties makes the semester fairer."*
- **`harmony`:** Prioritizes preserving group warmth and mutual ease over winning an argument.
  - *"I softened my phrasing because keeping the team calm mattered more."*
  - *"Sometimes letting a minor preference slide keeps the dorm floor livable."*
  - *"How we leave a talk feeling matters as much as the final choice."*
- **`efficiency`:** Focuses on cutting wasted time, bottlenecks, and friction to reach outcomes.
  - *"Splitting slides by owner saves three hours of circular meetings."*
  - *"If a script automates formatting, we should spend energy elsewhere."*
  - *"Short async updates beat long check-ins when tasks are clear."*
- **`autonomy`:** Values personal agency and room for people to own their own workflow.
  - *"Give me the goal and deadline, then let me pick my own workflow."*
  - *"Friends should be free to make choices without micromanagement."*
  - *"I work best in teams that align on goals rather than every step."*
- **`loyalty`:** Centers commitment to specific people or promises even at personal cost.
  - *"If my roommate is stranded before an exam, my schedule adjusts."*
  - *"Standing by people you committed to builds lasting trust."*
  - *"I do not abandon a club team midway when something shinier appears."*
- **`growth`:** Frames choices around stretching discomfort into skill and learning over time.
  - *"Early critique stings slightly, yet it is the fastest path to sharpen work."*
  - *"I picked the harder seminar to actually learn research debugging."*
  - *"Friends who challenge blind spots help me outgrow stale habits."*
- **`security`:** Prioritizes stability, predictability, and safe buffers against downside risk.
  - *"Submitting an evening early removes portal outage panic at midnight."*
  - *"Having a backup dataset saved us when the lab source stalled."*
  - *"Clear upfront expectations prevent last-minute exam week surprises."*
- **`honesty`:** Values transparent truth-telling even when polite dodging feels easier.
  - *"I prefer hearing my draft is weak now instead of polite nods."*
  - *"Disagreeing openly shows you take someone seriously enough to be candid."*
  - *"Admitting uncertainty beats pretending to know the proof in seminar."*
- **`curiosity`:** Follows unanswered questions, unfamiliar angles, and desire to understand.
  - *"I kept asking follow-ups because their framing surprised me."*
  - *"Building a weekend project to test an odd hunch is half the joy."*
  - *"I enjoy debates where nobody converts anyone and we explore ideas."*
- **`duty`:** Acts from reliability toward an agreed role or promise regardless of mood.
  - *"Once my name is on the roster, showing up prepared is non-negotiable."*
  - *"Writing clear documentation ensures the next lab shift is not stuck."*
  - *"Keeping standing commitments on tiring Tuesdays builds team trust."*
- **`other`:** Captures a named personal principle outside standard categories calmly.
  - *"I picked that studio time mainly because natural light helps craft."*
  - *"My choice came down to aligning around evening library shifts."*
  - *"I wanted room for serendipity rather than optimizing the evening."*
- **`multiple-or-unclear`:** Allowed outcome when stance reasoning is brief, mixed, or lacks one clear articulated category — never guessed.

### `maturity` (6 observable behaviour markers)
- **`perspective-taking`:** Explicitly considers how a moment looked or weighed on the other person.
  - *"I can see why she snapped after pulling two studio shifts in a row."*
  - *"From their side, my quietness looked distant even when I was tired."*
  - *"Maybe they pushed hard because the shared grade weighed on them."*
- **`ownership`:** Owns one's share of an oversight or overreaction without shifting blame.
  - *"My mistake was promising two groups the same night without checking."*
  - *"I should have flagged the code blocker three days earlier."*
  - *"I overreacted in chat and owned it the very next morning."*
- **`repair-after-conflict`:** Takes concrete follow-up steps after friction to mend rapport cleanly.
  - *"After rehearsal tension, I checked in over tea the next afternoon."*
  - *"I apologized for interrupting critique and asked to hear them out."*
  - *"We talked two days later and reset how we share sprint tasks."*
- **`boundary-setting`:** Communicates clear personal limits on time, capacity, or pace calmly.
  - *"I told the team I log off after 10pm so I wake clear for lab."*
  - *"When another favor came in during midterms, I said no early."*
  - *"I asked for an hour alone to collect thoughts before continuing."*
- **`asking-for-help`:** Reaches out cleanly to peers or mentors when stuck rather than isolating.
  - *"When the proof stalled, I asked my lab partner to walk step two."*
  - *"I reached out to the TA early rather than hiding a broken repo."*
  - *"Telling my study buddy I was swamped helped us split readings."*
- **`tolerance-of-disagreement`:** Maintains mutual respect around differing beliefs without forcing uniformity.
  - *"We disagreed on grading curves and still grabbed dinner calmly."*
  - *"I respect friends who pick stability even when I chase risk."*
  - *"Two people can hold opposite instincts and still collaborate warmly."*

## Complementary Pairing Table (`heuristic, not proven`)

From `backend/engine/stages/complementary_pairings.py` — every entry carries `caveat = "heuristic, not proven"` and only fires alongside concrete profile evidence quotes:

| Dimension | Pairing | Claim | Status |
| --- | --- | --- | --- |
| `coping` | `alone-first` + `talk-it-through` | Gives each other space and prompts — solo settling paired with verbal warmth. | heuristic, not proven |
| `orientation` | `planning` + `adapting` | Milestone planner and flexible adapter balance steadiness with creative pivots. | heuristic, not proven |
| `communication` | `direct` + `gentle` | Candid directness paired with gentle framing keeps honest feedback constructable. | heuristic, not proven |
| `conflict` | `confront-early` + `cool-off-then-talk` | Surfacing tension early pairs smoothly with brief cooling before deeper talks. | heuristic, not proven |

## Final TypeScript -> Python Parity Check

Before removing the legacy TypeScript matching engine, `compare_ts_python_parity.py` verified **6/6 exact persona parity** (`mode='all'`):

- `aarav`: `['nadia', 'talia', 'siddharth']` (`['shared_ground', 'complementary', 'practical']`, `insufficientEvidence=False`)
- `meera`: `['rohan', 'lucas', 'zainab']` (`['complementary', 'shared_ground', 'practical']`, `insufficientEvidence=False`)
- `kabir`: `['tariq', 'rohan', 'vikram']` (`['shared_ground', 'complementary', 'practical']`, `insufficientEvidence=False`)
- `zoya`: `['elena', 'meiling', 'priya']` (`['shared_ground', 'complementary', 'practical']`, `insufficientEvidence=False`)
- `rohan`: `['meera', 'marcus', 'zainab']` (`['complementary', 'shared_ground', 'practical']`, `insufficientEvidence=False`)
- `sam`: `[]` (`insufficientEvidence=True`)
