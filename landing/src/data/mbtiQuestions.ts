import type {
  MbtiAssessmentProfile,
  MbtiClarity,
  MbtiContextNote,
  MbtiDimension,
  MbtiDimensionResult,
  MbtiPole,
} from '../engine/types';

export interface MbtiScenarioQuestion {
  id: string;
  dimension: MbtiDimension;
  /** +1 means leftPole=E/S/T/J & rightPole=I/N/F/P; -1 flips them visually */
  direction: 1 | -1;
  prompt: string;
  leftBehavior: string;
  rightBehavior: string;
  leftPole: Exclude<MbtiPole, 'X'>;
  rightPole: Exclude<MbtiPole, 'X'>;
}

export interface MbtiAnswerInput {
  questionId: string;
  dimension: MbtiDimension;
  direction: 1 | -1;
  choiceIndex: number; // 0..4 (0=strong left, 2=middle, 4=strong right)
  isDepends: boolean;
  dependsNote?: string;
}

export const ACT1_BREATHER_LINES: string[] = [
  'Answer from what you actually do on an ordinary Tuesday — not what sounds impressive.',
  'Notice which choices made you pause — the Guide will ask about those nuances next.',
  'Halfway. Nothing here is right or wrong.',
  'Last set for this sketch. Take it light; you get to correct anything you disagree with.',
  'Going deeper adds sharper contrast across gray areas.',
  'Halfway through the deep set. Think of real moments from this semester.',
  'Almost done with the tendencies sketch — nuance over labels.',
  'Final questions before we draw the four spectrum lines.',
];

// 40 100% original campus/everyday situations.
// Indices 0..19 (Quick mode): 5 EI, 5 SN, 5 TF, 5 JP with mixed directions & interleaved dimensions.
// Indices 20..39 (Full mode expansion): 5 EI, 5 SN, 5 TF, 5 JP completing exact 10 per axis (5 dir:+1, 5 dir:-1).
export const MBTI_SCENARIO_QUESTIONS: MbtiScenarioQuestion[] = [
  // ================= SCREEN 1 (Questions 1-5) =================
  {
    id: 'q1-jp',
    dimension: 'JP',
    direction: 1,
    prompt: "It's the night before a group project deadline and your chat is pure chaos. You…",
    leftBehavior: 'Lock a concrete checklist with owners and timestamps immediately',
    rightBehavior: 'Jump into whichever messy piece feels alive right now and improvise',
    leftPole: 'J',
    rightPole: 'P',
  },
  {
    id: 'q2-ei',
    dimension: 'EI',
    direction: -1,
    prompt: 'After three hours of back-to-back seminar discussion, your evening is free. You…',
    leftBehavior: 'Head somewhere quiet with headphones to hear your own thoughts again',
    rightBehavior: 'Text a couple friends to grab late dinner and keep talking it through',
    leftPole: 'I',
    rightPole: 'E',
  },
  {
    id: 'q3-tf',
    dimension: 'TF',
    direction: 1,
    prompt: "A close friend asks for honest feedback on a draft essay that still isn't working. You…",
    leftBehavior: 'Point cleanly to the structural flaw first so they can fix it fast',
    rightBehavior: "Start with what resonates emotionally before easing into what's tangled",
    leftPole: 'T',
    rightPole: 'F',
  },
  {
    id: 'q4-sn',
    dimension: 'SN',
    direction: -1,
    prompt: 'A professor pitches an open-ended semester lab without a rubric. You first ask…',
    leftBehavior: '“What bigger unseen pattern or question could we explore with this?”',
    rightBehavior: '“What exact deliverables, tools, and steps count as done?”',
    leftPole: 'N',
    rightPole: 'S',
  },
  {
    id: 'q5-ei',
    dimension: 'EI',
    direction: 1,
    prompt: "You walk into a club mixer knowing almost nobody. Fifteen minutes in, you're usually…",
    leftBehavior: 'Talking to two strangers near the snacks and picking up energy as you go',
    rightBehavior: 'Having one quiet conversation on the edge or checking your watch to slip out',
    leftPole: 'E',
    rightPole: 'I',
  },

  // ================= SCREEN 2 (Questions 6-10) =================
  {
    id: 'q6-tf',
    dimension: 'TF',
    direction: -1,
    prompt: 'Two teammates disagree over which technical feature to cut before Friday. You weigh…',
    leftBehavior: 'Which cut protects group morale and keeps everyone proud of their work',
    rightBehavior: 'Which cut keeps the system architecture cleanest regardless of feelings',
    leftPole: 'F',
    rightPole: 'T',
  },
  {
    id: 'q7-sn',
    dimension: 'SN',
    direction: 1,
    prompt: 'When someone explains a brand-new topic to you, things click fastest when they…',
    leftBehavior: 'Walk through one worked real-world example step by step',
    rightBehavior: 'Sketch the overarching metaphor first and fill in details later',
    leftPole: 'S',
    rightPole: 'N',
  },
  {
    id: 'q8-jp',
    dimension: 'JP',
    direction: -1,
    prompt: 'You have an open, unscheduled Sunday ahead of you. By noon, it probably looks like…',
    leftBehavior: 'Following whatever curiosity tugs on you without a clock',
    rightBehavior: 'Working smoothly through a rough mental plan you set Saturday night',
    leftPole: 'P',
    rightPole: 'J',
  },
  {
    id: 'q9-ei',
    dimension: 'EI',
    direction: 1,
    prompt: "You're wrestling with a blurry half-formed thesis idea. You'd rather…",
    leftBehavior: 'Say it clumsily out loud to a classmate to see what sticks',
    rightBehavior: 'Write two quiet pages alone until it survives your own scrutiny',
    leftPole: 'E',
    rightPole: 'I',
  },
  {
    id: 'q10-sn',
    dimension: 'SN',
    direction: 1,
    prompt: 'Notice what your mind naturally tracks during a walk across campus:',
    leftBehavior: 'Exact textures — weather, footsteps, shop posters, how crowded the quad feels',
    rightBehavior: 'Disconnected threads — half an argument, a book quote, an idea for next month',
    leftPole: 'S',
    rightPole: 'N',
  },

  // ================= SCREEN 3 (Questions 11-15 — Halfway Quick) =================
  {
    id: 'q11-tf',
    dimension: 'TF',
    direction: 1,
    prompt: 'A student committee rule seems technically fair on paper, yet clearly hurts one person. You…',
    leftBehavior: 'Hold the consistent rule so the precedent stays fair for everyone later',
    rightBehavior: 'Bend the rule this once because real human context matters more than symmetry',
    leftPole: 'T',
    rightPole: 'F',
  },
  {
    id: 'q12-jp',
    dimension: 'JP',
    direction: 1,
    prompt: 'Three weeks before finals or a capstone showcase, your calendar tends to have…',
    leftBehavior: 'Blocked reading/build milestones already spaced across each week',
    rightBehavior: 'Loose awareness of due dates, knowing momentum builds best close up',
    leftPole: 'J',
    rightPole: 'P',
  },
  {
    id: 'q13-ei',
    dimension: 'EI',
    direction: -1,
    prompt: 'During a fast brainstorming table in studio, you notice yourself mostly…',
    leftBehavior: 'Listening quietly for ten minutes, then dropping one distilled point',
    rightBehavior: 'Testing four rough reactions rapidly out loud to move the room',
    leftPole: 'I',
    rightPole: 'E',
  },
  {
    id: 'q14-sn',
    dimension: 'SN',
    direction: -1,
    prompt: 'In an unfamiliar city for a weekend conference, you navigate the afternoon by…',
    leftBehavior: 'Following intuitive side streets to see how the place “feels” as a whole',
    rightBehavior: 'Picking two concrete vetted spots on a map and moving deliberately between them',
    leftPole: 'N',
    rightPole: 'S',
  },
  {
    id: 'q15-tf',
    dimension: 'TF',
    direction: -1,
    prompt: 'When someone comes to you frustrated about an unfair grade, your instinct is first to…',
    leftBehavior: 'Validate how stinging and demoralizing that week felt before strategizing',
    rightBehavior: 'Diagnose which rubric criteria failed and plan a crisp appeal email',
    leftPole: 'F',
    rightPole: 'T',
  },

  // ================= SCREEN 4 (Questions 16-20 — End Quick) =================
  {
    id: 'q16-jp',
    dimension: 'JP',
    direction: -1,
    prompt: 'Halfway into building a side project, you discover an unexpected cooler direction. You…',
    leftBehavior: 'Pivot cheerfully even if it scraps a clean timeline you made Monday',
    rightBehavior: 'Finish the committed scope first and park the tangent cleanly in a backlog',
    leftPole: 'P',
    rightPole: 'J',
  },
  {
    id: 'q17-ei',
    dimension: 'EI',
    direction: 1,
    prompt: 'When good news lands (an internship, paper acceptance, finished piece), you first…',
    leftBehavior: 'Celebrate immediately with friends or call someone right from the hallway',
    rightBehavior: 'Savor it privately for an hour before telling one or two close people',
    leftPole: 'E',
    rightPole: 'I',
  },
  {
    id: 'q18-sn',
    dimension: 'SN',
    direction: -1,
    prompt: 'Remembering a conversation from two weeks ago, what comes back most vividly?',
    leftBehavior: 'The strange implication or future thread sparked halfway through',
    rightBehavior: 'Specific phrases they used, where you sat, and what was literally decided',
    leftPole: 'N',
    rightPole: 'S',
  },
  {
    id: 'q19-tf',
    dimension: 'TF',
    direction: 1,
    prompt: 'Someone challenges your core argument sharply in seminar. Inside, you mainly feel…',
    leftBehavior: 'Curious to stress-test the logic cleanly — sharpness feels respectful',
    rightBehavior: 'Tense about the room tone unless we establish goodwill first',
    leftPole: 'T',
    rightPole: 'F',
  },
  {
    id: 'q20-jp',
    dimension: 'JP',
    direction: 1,
    prompt: 'Looking at your desk or desktop folders mid-semester:',
    leftBehavior: 'Clear named folders and a calm sense of knowing where things belong',
    rightBehavior: 'Piles or nested tabs that make instant sense to you even if messy outside',
    leftPole: 'J',
    rightPole: 'P',
  },

  // ================= SCREEN 5 (Questions 21-25 — Deep Expansion) =================
  {
    id: 'q21-ei',
    dimension: 'EI',
    direction: -1,
    prompt: 'Preparing for a tough oral presentation or interview, you sharpen best by…',
    leftBehavior: 'Rehearsing silently alone until every transition feels effortless',
    rightBehavior: 'Grabbing a roommate to run messy live Q&A back and forth',
    leftPole: 'I',
    rightPole: 'E',
  },
  {
    id: 'q22-sn',
    dimension: 'SN',
    direction: 1,
    prompt: 'Cooking dinner or setting up a new software tool with no tutorial yet:',
    leftBehavior: 'Check concrete specs, taste/test steadily, and adjust one measured step at a time',
    rightBehavior: 'Improvise a wild flavor or workflow experiment just to see what happens',
    leftPole: 'S',
    rightPole: 'N',
  },
  {
    id: 'q23-tf',
    dimension: 'TF',
    direction: -1,
    prompt: 'Notice which compliment actually stays with you longer:',
    leftBehavior: '“You somehow always know what people in the room actually need.”',
    rightBehavior: '“Your argument cut through a three-hour tangle in two minutes.”',
    leftPole: 'F',
    rightPole: 'T',
  },
  {
    id: 'q24-jp',
    dimension: 'JP',
    direction: -1,
    prompt: 'A friend texts at 8pm: “Drop everything, tiny road trip for midnight diner pie?” You…',
    leftBehavior: 'Grab your jacket — memories rarely arrive on a calendar',
    rightBehavior: 'Check tomorrow’s commitments first and suggest Friday instead',
    leftPole: 'P',
    rightPole: 'J',
  },
  {
    id: 'q25-sn',
    dimension: 'SN',
    direction: 1,
    prompt: 'Choosing electives outside your major, you lean toward courses that…',
    leftBehavior: 'Teach tangible observable craft — field lab, woodworking, archival printmaking',
    rightBehavior: 'Play with speculative ethics, sci-fi futures, or abstract meta-theory',
    leftPole: 'S',
    rightPole: 'N',
  },

  // ================= SCREEN 6 (Questions 26-30 — Deep Expansion) =================
  {
    id: 'q26-ei',
    dimension: 'EI',
    direction: 1,
    prompt: 'Studying at the campus library on a busy Wednesday:',
    leftBehavior: 'Prefer a hum of nearby friends on the main floor for shared accountability',
    rightBehavior: 'Hunt for the quietest hidden corner carrel far from foot traffic',
    leftPole: 'E',
    rightPole: 'I',
  },
  {
    id: 'q27-tf',
    dimension: 'TF',
    direction: 1,
    prompt: 'Picking between two summer internship offers of similar pay:',
    leftBehavior: 'Compare career leverage, technical skill ceiling, and clean metrics',
    rightBehavior: 'Trust who you felt genuinely human and cared for around during interviews',
    leftPole: 'T',
    rightPole: 'F',
  },
  {
    id: 'q28-jp',
    dimension: 'JP',
    direction: 1,
    prompt: 'Packing before heading back home for campus break:',
    leftBehavior: 'Bag nearly zipped the evening before with chargers checked off',
    rightBehavior: 'Tossing essentials in thirty minutes before the train arrives',
    leftPole: 'J',
    rightPole: 'P',
  },
  {
    id: 'q29-ei',
    dimension: 'EI',
    direction: -1,
    prompt: 'On a long weekend trip with five friends, by Day 2 you silently crave…',
    leftBehavior: 'A solo morning coffee walk with nobody asking where to go next',
    rightBehavior: 'Organizing a card game or café stop to pull everyone back together',
    leftPole: 'I',
    rightPole: 'E',
  },
  {
    id: 'q30-sn',
    dimension: 'SN',
    direction: -1,
    prompt: 'Reading a dense history or research chapter, your margin notes capture mostly…',
    leftBehavior: 'Arrows connecting it to three unrelated ideas from other books',
    rightBehavior: 'Key dates, empirical evidence, and clean bullet summaries',
    leftPole: 'N',
    rightPole: 'S',
  },

  // ================= SCREEN 7 (Questions 31-35 — Deep Expansion) =================
  {
    id: 'q31-tf',
    dimension: 'TF',
    direction: -1,
    prompt: 'At a club budget vote, a beloved community event runs slightly over budget. You…',
    leftBehavior: 'Vote to protect the tradition because campus belonging is hard to price',
    rightBehavior: 'Trim or defer it calmly until the budget sheet genuinely balances',
    leftPole: 'F',
    rightPole: 'T',
  },
  {
    id: 'q32-jp',
    dimension: 'JP',
    direction: -1,
    prompt: 'Receiving an email invitation to a casual coffee three weeks from now:',
    leftBehavior: '“Sounds fun — ping me closer to that week when life is clearer!”',
    rightBehavior: '“How’s Thursday 4pm? Putting it in my calendar now.”',
    leftPole: 'P',
    rightPole: 'J',
  },
  {
    id: 'q33-ei',
    dimension: 'EI',
    direction: 1,
    prompt: 'Joining a brand-new 4-person lab team in Week 1, you tend to…',
    leftBehavior: 'Initiate intros and propose the first hangout right away',
    rightBehavior: 'Wait to get a feel for everyone individually across the first two meetings',
    leftPole: 'E',
    rightPole: 'I',
  },
  {
    id: 'q34-sn',
    dimension: 'SN',
    direction: 1,
    prompt: 'When troubleshooting a stubborn bug or kitchen mishap, you trust most…',
    leftBehavior: 'Methodical sensor check: inspect inputs, reproduce step 1, verify observations',
    rightBehavior: 'Hunches about the weird hidden cause nobody else thought could be related',
    leftPole: 'S',
    rightPole: 'N',
  },
  {
    id: 'q35-tf',
    dimension: 'TF',
    direction: 1,
    prompt: 'During a tense housemate talk over shared chores:',
    leftBehavior: 'Focus cleanly on systems — a clear rotation schedule solves friction permanently',
    rightBehavior: 'Focus first on making sure nobody feels accused or quietly resentful',
    leftPole: 'T',
    rightPole: 'F',
  },

  // ================= SCREEN 8 (Questions 36-40 — End Deep) =================
  {
    id: 'q36-jp',
    dimension: 'JP',
    direction: 1,
    prompt: 'Checking a decision once you finally commit to it (major track, apartment, team role):',
    leftBehavior: 'Feel settled right away — closing tabs brings real relief',
    rightBehavior: 'Keep glancing at backup doors just in case context shifts later',
    leftPole: 'J',
    rightPole: 'P',
  },
  {
    id: 'q37-ei',
    dimension: 'EI',
    direction: -1,
    prompt: 'A quiet Saturday campus hackathon is wrapped. Right after demos, you want…',
    leftBehavior: 'Decompression — walk home slowly listening to music before celebrating tomorrow',
    rightBehavior: 'After-party energy — debrief the night with other teams over fries',
    leftPole: 'I',
    rightPole: 'E',
  },
  {
    id: 'q38-sn',
    dimension: 'SN',
    direction: -1,
    prompt: 'Describing a movie you loved to someone who hasn’t seen it yet:',
    leftBehavior: 'Talk about its haunting theme and what it made you question about life',
    rightBehavior: 'Describe the unforgettable opening shot, pacing, and standout performances',
    leftPole: 'N',
    rightPole: 'S',
  },
  {
    id: 'q39-tf',
    dimension: 'TF',
    direction: -1,
    prompt: 'When making an unpopular call for a team project, what keeps you up longer?',
    leftBehavior: 'Wondering whether a teammate felt unheard or hurt by the call',
    rightBehavior: 'Wondering whether there was a logical blind spot in the tradeoff math',
    leftPole: 'F',
    rightPole: 'T',
  },
  {
    id: 'q40-jp',
    dimension: 'JP',
    direction: -1,
    prompt: 'Starting a blank creative or research notebook for a new term:',
    leftBehavior: 'Open straight to any random page and let structure emerge organically',
    rightBehavior: 'Number pages, add a small index, and keep sections clearly separated',
    leftPole: 'P',
    rightPole: 'J',
  },
];

export const DIMENSION_LABELS: Record<
  MbtiDimension,
  {
    title: string;
    leftName: string;
    rightName: string;
    leftPole: Exclude<MbtiPole, 'X'>;
    rightPole: Exclude<MbtiPole, 'X'>;
  }
> = {
  EI: {
    title: 'Where energy recharges',
    leftName: 'Extraversion (Outward)',
    rightName: 'Introversion (Inward)',
    leftPole: 'E',
    rightPole: 'I',
  },
  SN: {
    title: 'How information lands',
    leftName: 'Sensing (Grounded)',
    rightName: 'Intuition (Patterns)',
    leftPole: 'S',
    rightPole: 'N',
  },
  TF: {
    title: 'How hard calls get weighed',
    leftName: 'Thinking (Criteria)',
    rightName: 'Feeling (Impact)',
    leftPole: 'T',
    rightPole: 'F',
  },
  JP: {
    title: 'How life stays organized',
    leftName: 'Judging (Settled)',
    rightName: 'Perceiving (Open)',
    leftPole: 'J',
    rightPole: 'P',
  },
};

export function clarityFromMagnitude(absLean: number): MbtiClarity {
  if (absLean >= 0.58) return 'Clear';
  if (absLean >= 0.28) return 'Moderate';
  return 'Slight';
}

export function scoreMbtiAssessment(
  answers: Record<string, MbtiAnswerInput>,
  disputed: MbtiDimension[],
  mode: 'quick' | 'full',
  questionPool: MbtiScenarioQuestion[] = MBTI_SCENARIO_QUESTIONS
): MbtiAssessmentProfile {
  const activeQuestions =
    mode === 'quick' ? questionPool.slice(0, 20) : questionPool.slice(0, 40);

  const totals: Record<MbtiDimension, { sum: number; count: number }> = {
    EI: { sum: 0, count: 0 },
    SN: { sum: 0, count: 0 },
    TF: { sum: 0, count: 0 },
    JP: { sum: 0, count: 0 },
  };

  const contextNotes: MbtiContextNote[] = [];

  for (const q of activeQuestions) {
    const ans = answers[q.id];
    if (!ans) continue;

    if (ans.isDepends) {
      contextNotes.push({
        questionId: q.id,
        prompt: q.prompt,
        note: (ans.dependsNote ?? '').trim() || 'Marked "It depends" — context shapes this response.',
      });
      continue;
    }

    // choiceIndex in 0..4 maps to -1 .. +1
    const rawStep = (ans.choiceIndex - 2) / 2;
    // q.direction = +1: left is E/S/T/J (-), right is I/N/F/P (+)
    // q.direction = -1: left is I/N/F/P (+), right is E/S/T/J (-)
    const contribution = rawStep * q.direction;
    totals[q.dimension].sum += contribution;
    totals[q.dimension].count += 1;
  }

  const dims = {} as Record<MbtiDimension, MbtiDimensionResult>;
  const orderedDims: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];
  let softLetters = '';

  for (const dim of orderedDims) {
    const { sum, count } = totals[dim];
    const lean = count > 0 ? Math.max(-1, Math.min(1, sum / count)) : 0;
    const absLean = Math.abs(lean);
    const meta = DIMENSION_LABELS[dim];

    // Treat near-zero margin (< 0.04) cleanly as 'X' balanced rather than forcing a side
    const pole: MbtiPole =
      absLean < 0.04 ? 'X' : lean < 0 ? meta.leftPole : meta.rightPole;

    dims[dim] = {
      pole,
      lean: Number(lean.toFixed(3)),
      clarity: clarityFromMagnitude(absLean),
      userDisputed: disputed.includes(dim),
    };

    softLetters += pole;
  }

  return {
    mode,
    dims,
    disputed: [...disputed],
    contextNotes,
    softLetters,
  };
}
