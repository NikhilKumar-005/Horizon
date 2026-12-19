export interface CardItem {
  title: string;
  detail: string;
  yourQuote: string;
  theirQuote: string;
}

export interface CardTab {
  id: string;
  label: string;
  lead: string;
  items: CardItem[];
  note: string;
}

export const MATCH_TABS: CardTab[] = [
  {
    id: 'shared-ground',
    label: 'Shared Ground',
    lead: 'Where familiarity starts before either student speaks.',
    items: [
      {
        title: 'Curiosity overlap in acoustic architecture & ethics',
        detail: 'Named independently across two separate prompts — no forced hobby checklist.',
        yourQuote: '“Curious how quiet street acoustics shape whether roommates actually talk.”',
        theirQuote: '“Designing calm shared studio spaces without constant background churn.”',
      },
      {
        title: 'Async thoughtful check-ins over constant group chat',
        detail: 'Both prefer focused weekly sessions without social-feed pressure.',
        yourQuote: '“I’d rather send one thoughtful voice note or outline than 40 tiny texts.”',
        theirQuote: '“Focused one-on-one debriefs beat noisy group channels every time.”',
      },
    ],
    note: 'Shared interests warm an opening — never weighted as the whole story.',
  },
  {
    id: 'aligned-perspectives',
    label: 'Aligned Perspectives',
    lead: 'Deep value convergence measured from verified stances and reasoning.',
    items: [
      {
        title: 'Intellectual humility when revising an idea',
        detail: 'Both placed weight on changing course gracefully when evidence pushes back.',
        yourQuote: '“Admitting I missed an assumption early feels freeing rather than awkward.”',
        theirQuote: '“Respect grows fastest with classmates who test their own beliefs aloud.”',
      },
      {
        title: 'Honesty paired with timing and care',
        detail: 'Both answered Mixed for similar reasons — truth matters, delivered gently.',
        yourQuote: '“Say the honest thing, just don’t corner someone right before an exam.”',
        theirQuote: '“Candor keeps resentment out if your tone aims to help, not score points.”',
      },
    ],
    note: 'Only exact quotes explicitly marked “Can be quoted” appear verbatim here.',
  },
  {
    id: 'complementary-dynamics',
    label: 'Complementary Dynamics',
    lead: 'Differences that steady rather than collide.',
    items: [
      {
        title: 'Structured systems framing paired with exploratory prototyping',
        detail: 'Distinct problem-solving habits that fill each other’s blind spots cleanly.',
        yourQuote: '“Strongest breaking hard problems down step by step cleanly.”',
        theirQuote: '“Thrives sketching three fast prototypes before locking an architecture.”',
      },
      {
        title: 'Difference worth exploring: space first vs. steady reassurance',
        detail:
          'Named candidly upfront — one takes quiet space under strain while the other listens without rushing.',
        yourQuote: '“Need thirty quiet walking minutes before unpacking what went wrong.”',
        theirQuote: '“Happy waiting quietly until a collaborator feels ready to talk.”',
      },
    ],
    note: 'Tensions are never buried inside positive bullet lists.',
  },
  {
    id: 'practical-readiness',
    label: 'Practical Readiness',
    lead: 'Can two schedules actually meet on campus?',
    items: [
      {
        title: 'Overlapping windows: Tuesday & Thursday late afternoons',
        detail: 'Both work from North Campus library spaces twice a week.',
        yourQuote: '“Available weekday afternoons & late Tuesday focus blocks.”',
        theirQuote: '“Usually stationed in the design commons Tuesday and Thursday afternoons.”',
      },
      {
        title: 'Both opted into Study partner & Project collaborator',
        detail: 'Confirmed mutual mode intent and campus collaboration expectations.',
        yourQuote: '“Looking for project partner or calm study accountability.”',
        theirQuote: '“Seeking an engineering co-builder for a tactile accessibility prototype.”',
      },
    ],
    note: 'Verified logistics prevent promising pairings from stalling on scheduling.',
  },
  {
    id: 'conversation-starters',
    label: 'Conversation Starters',
    lead: 'Honest openings grounded in your shared reflections.',
    items: [
      {
        title: '“What assumption in your current coursework changed for you recently?”',
        detail: 'Drawn from shared emphasis on intellectual humility.',
        yourQuote: '“Changing views cleanly when evidence shifts.”',
        theirQuote: '“Testing assumptions aloud with peers.”',
      },
      {
        title: '“When a critique gets noisy, what helps you recover your focus first?”',
        detail: 'References complementary coping preferences gently.',
        yourQuote: '“Quiet walking decompression before dialogue.”',
        theirQuote: '“Listening quietly until the dust settles.”',
      },
    ],
    note: 'Items left “Matching only” remain paraphrased and never expose your exact words.',
  },
];
