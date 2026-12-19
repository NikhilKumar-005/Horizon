import type { MbtiDimension, MbtiPole } from '../types/horizon';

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

// Quick mode set (Questions 1..20): 5 EI, 5 SN, 5 TF, 5 JP with mixed directions & interleaved dimensions.
export const MBTI_ITEMS_QUICK: MbtiScenarioQuestion[] = [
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
];
