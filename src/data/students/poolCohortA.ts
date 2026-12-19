import type { StudentProfile } from '../../types/horizon';
import { DEMO_UNIVERSITY_NAME } from './loginPersonas';

export const POOL_COHORT_A: StudentProfile[] = [
  {
    id: 'nadia',
    displayName: 'Nadia Okafor',
    email: 'nadia.okafor@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'CS & Philosophy',
    year: '3rd year',
    mbti: 'INTJ',
    interests: [
      'Mechanistic interpretability and epistemic safety in neural networks',
      'Formal proof assistants and philosophy of mind',
      'Quiet tea-house reading and classical ambient records',
    ],
    goals: [
      'Write a clear seminar thesis bridging formal logic and neural model interpretability',
    ],
    values: [
      'Intellectual humility: changing views immediately when counterexamples hold',
      'Patient precision and craftsmanship over publication chase',
    ],
    communicationStyle:
      'Writes thoughtful unhurried paragraphs; appreciates focused silence before deep conceptual exchanges.',
    copingStyle:
      'Steps into quiet solitude with a notebook to untangle pressure before inviting feedback.',
    conflictStyle:
      'Calm, premise-first disagreement that treats truth as a shared search.',
    strengths: ['Epistemic clarity, clean proof writing, steady long-horizon research focus'],
    growthAreas: ['Sharing creative half-finished instincts outside technical domains'],
    lookingFor: ['study', 'conversation', 'project'],
    lifeStory: 'Switched from competitive programming to epistemology after discovering Gödel and never looked back.',
    answeredCount: 15,
    availabilityWindows: ['weekday evenings', 'saturday afternoons'],
    orbSignature: { warmHex: '#EB6B3A', coolHex: '#34D1BF', facetedness: 0.9, energy: 0.32 },
  },
  {
    id: 'talia',
    displayName: 'Talia Morales',
    email: 'talia.morales@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Human-Computer Interaction',
    year: '3rd year',
    mbti: 'INFJ',
    interests: [
      'Assistive screen-reader interfaces for civic accessibility',
      'Community storytelling and participatory user research',
    ],
    goals: [
      'Partner with a sharp ML architectures builder to ship a screen-reader document explainer',
      'Center lived accessibility needs over flashy AI wrappers',
    ],
    values: [
      'Technology built with real human dignity and patience',
      'Intellectual humility when observing users struggle with your assumptions',
    ],
    communicationStyle:
      'Warm yet concise written updates paired with attentive 1-on-1 design reviews.',
    copingStyle:
      'Patiently gives teammates breathing room under stress while listening without interrupting.',
    conflictStyle:
      'Addresses tension candidly with care and clear focus on shared values.',
    strengths: [
      'Translating complex human interviews and messy drafts into empathetic civic product flows',
      'Drawing out quiet teammates gently without rushing unfinished thinking',
    ],
    growthAreas: ['Turning mathematical specifications into low-level optimization algorithms'],
    lookingFor: ['project', 'conversation', 'friend'],
    lifeStory: 'Built low-bandwidth transit guides with visually impaired commuters before coming to Horizon Demo.',
    answeredCount: 15,
    availabilityWindows: ['weekday evenings', 'saturday afternoons'],
    orbSignature: { warmHex: '#F39A6D', coolHex: '#38D6C3', facetedness: 0.42, energy: 0.56 },
  },
  {
    id: 'siddharth',
    displayName: 'Siddharth Kulkarni',
    email: 'siddharth.k@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Applied Mathematics & Systems',
    year: '3rd year',
    mbti: 'ISTJ',
    interests: [
      'Distributed algorithms and graduate probability problem sets',
      'Chamber music sight-reading',
    ],
    goals: [
      'Keep steady evening library study blocks for linear algebra and ML systems exams',
      'Co-debug clean systems engineering assignments without last-minute panic',
    ],
    values: [
      'Verifiable rigor, keeping commitments, and quiet craftsmanship',
      'Admitting unknowns transparently before shipping fragile code',
    ],
    communicationStyle:
      'Clear scheduled async checkpoints and punctual silent coworking sessions.',
    copingStyle:
      'Takes quiet space to re-read fundamentals step by step until stress turns into a checklist.',
    conflictStyle:
      'Calm, pragmatic troubleshooting rooted in mutual respect.',
    strengths: ['Dependable deadline cadence and meticulous proof verification'],
    growthAreas: ['Generating unconventional blue-sky project directions'],
    lookingFor: ['study', 'project'],
    lifeStory: 'Maintains a two-column error log for every math course so mistakes become permanent teachers.',
    answeredCount: 14,
    availabilityWindows: ['weekday evenings', 'saturday afternoons'],
    orbSignature: { warmHex: '#D87A4E', coolHex: '#5AB7AD', facetedness: 0.86, energy: 0.35 },
  },
  {
    id: 'karan',
    displayName: 'Karan Malhotra',
    email: 'karan.m@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Computer Science',
    year: '3rd year',
    mbti: 'ESTJ',
    interests: [
      'Neural models and fast GPU inference benchmarks',
      'Classic sci-fi and competitive chess',
    ],
    goals: [
      'Beat leaderboard benchmarks fast and raise pre-seed capital before graduation',
    ],
    values: [
      'Shipping aggressively first and defending every thesis loudly in critiques',
      'Winning debates cleanly matters more than slowing down for consensus',
    ],
    communicationStyle:
      'Constant fast messaging pings expecting immediate replies at all hours.',
    copingStyle:
      'Confronts pressure immediately with urgent check-ins and pushes teammates to react on the spot.',
    conflictStyle:
      'Fiercely assertive pushback; dislikes slow private deliberation.',
    strengths: ['Relentless hustle and quick prototype speed'],
    growthAreas: ['Patience with quiet reflection and ethical edge cases'],
    lookingFor: ['project', 'study'],
    lifeStory: 'Built three hackathon bots in one semester and measures weeks in commits.',
    answeredCount: 13,
    availabilityWindows: ['late nights'],
    orbSignature: { warmHex: '#FF6B3D', coolHex: '#4E8288', facetedness: 0.72, energy: 0.92 },
  },
  {
    id: 'ananya',
    displayName: 'Ananya Sen',
    email: 'ananya.sen@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Architecture & Urban Design',
    year: '3rd year',
    mbti: 'ENFP',
    interests: [
      'Community mutual-aid commons and equitable public space design',
      'Zine binding, field sketching, and acoustic streetscapes',
    ],
    goals: [
      'Co-create accessible neighborhood gathering maps and community workshops this year',
    ],
    values: [
      'Human dignity in everyday built spaces and brave playful experimentation',
      'Listening generously to lived stories before sketching solutions',
    ],
    communicationStyle:
      'Warm studio check-ins, shared sketchbook photos, and enthusiastic live brainstorming.',
    copingStyle:
      'Talks through stress over hot chai with studio friends and sketches ways forward.',
    conflictStyle:
      'Addresses tension openly with warmth and care for everyone’s voice.',
    strengths: ['Visual storytelling, empathetic facilitation, adaptive prototyping'],
    growthAreas: ['Keeping spreadsheet budgets tightly organized'],
    lookingFor: ['project', 'friend', 'conversation'],
    lifeStory: 'Documented forty hand-painted corner benches across campus to map where students actually linger.',
    answeredCount: 15,
    availabilityWindows: ['weekday afternoons', 'weekday evenings'],
    orbSignature: { warmHex: '#FF8D5E', coolHex: '#62C7BC', facetedness: 0.2, energy: 0.85 },
  },
  {
    id: 'rohit',
    displayName: 'Rohit Menon',
    email: 'rohit.menon@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Data Engineering & Systems',
    year: '4th year',
    mbti: 'ISTJ',
    interests: [
      'Accessible civic open data pipelines',
      'Documentaries on public transit history',
    ],
    goals: [
      'Partner with a creative social-venture founder who needs rigorous operations and data modeling',
    ],
    values: [
      'Dependability, equity-minded public service, and honest testing before hype',
    ],
    communicationStyle:
      'Structured asynchronous milestones balanced with patient weekly debriefs.',
    copingStyle:
      'Listens steadily while anxious teammates vent, then turns chaos into clear checklists.',
    conflictStyle:
      'Calm, practical, never takes critique personally.',
    strengths: [
      'Sustained financial & data systems architecture and long-horizon milestone discipline',
      'Holding a steady calm space while creative founders talk ideas out',
    ],
    growthAreas: ['Warming up narrative pitches to non-technical audiences'],
    lookingFor: ['project', 'friend'],
    lifeStory: 'Rebuilt his hometown library catalog tool by hand before sophomore year.',
    answeredCount: 15,
    availabilityWindows: ['weekday afternoons', 'weekday evenings'],
    orbSignature: { warmHex: '#D17447', coolHex: '#46B3A9', facetedness: 0.84, energy: 0.4 },
  },
  {
    id: 'vikram',
    displayName: 'Vikram Das',
    email: 'vikram.das@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Robotics Engineering',
    year: '4th year',
    mbti: 'ISTP',
    interests: [
      'Precision hardware fabrication, CNC mills, and mechanical linkages',
      'Weekend gravel riding and low-key mechanical repair',
    ],
    goals: [
      'Build rugged assistive robotics hardware and prep technical engineering interviews together',
    ],
    values: [
      'Fixing real physical constraints quietly with zero ego',
      'Keeping promises when builds run late',
    ],
    communicationStyle:
      'Brief, purposeful lab notes and quiet side-by-side bench collaboration.',
    copingStyle:
      'Steps onto a trail ride or machine bench alone to reset before returning calm.',
    conflictStyle:
      'Root-cause engineering candor without blame.',
    strengths: ['Machine tolerance craftsmanship and unshakeable bench calm'],
    growthAreas: ['Enjoying abstract theoretical speculation without physical artifacts'],
    lookingFor: ['project', 'study', 'friend'],
    lifeStory: 'Once machined replacement bronze gears for a campus observatory dome on a rainy Friday.',
    answeredCount: 14,
    availabilityWindows: ['early mornings', 'weekday afternoons'],
    orbSignature: { warmHex: '#DF7A47', coolHex: '#4EA89E', facetedness: 0.8, energy: 0.42 },
  },
  {
    id: 'farah',
    displayName: 'Farah Al-Mansoor',
    email: 'farah.almansoor@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Mechanical & Thermal Systems',
    year: '4th year',
    mbti: 'ESTJ',
    interests: [
      'Thermodynamics problem sets and clean turbine efficiency',
      'Early morning running clubs and structured prep notebooks',
    ],
    goals: [
      'Run 7:30am placement technical mock interviews and co-build an assistive desk rig',
    ],
    values: [
      'Showing up on time and following through cleanly for study partners',
      'Honesty anchored in tangible preparation',
    ],
    communicationStyle:
      'Punctual clear checklists paired with brisk friendly post-session coffee.',
    copingStyle:
      'Stays grounded through morning runs and calm structured problem breakdown.',
    conflictStyle:
      'Direct practical fairness without personal drama.',
    strengths: ['Clear technical articulation, interview structure, punctual accountability'],
    growthAreas: ['Slowing down to leave projects unscheduled on weekends'],
    lookingFor: ['study', 'project'],
    lifeStory: 'Organized a peer-led 4th-year CAD review group that meets every Tuesday at dawn.',
    answeredCount: 14,
    availabilityWindows: ['early mornings', 'weekday afternoons'],
    orbSignature: { warmHex: '#EB6B3A', coolHex: '#59B4AC', facetedness: 0.85, energy: 0.65 },
  },
];
