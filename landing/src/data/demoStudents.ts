import type { StudentProfile } from '../engine/types';
import { hydrateStudentWithAssessmentDepth } from './demoPersonaDepth';

export const DEMO_UNIVERSITY_NAME = 'Horizon Demo University' as const;

const RAW_DEMO_STUDENTS: StudentProfile[] = [
  // =========================================================================
  // 6 LOGIN PERSONAS (including Sam with low-evidence onboarding baseline)
  // =========================================================================
  {
    id: 'aarav',
    displayName: 'Aarav',
    email: 'aarav@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Computer Science',
    year: '3rd year',
    mbti: 'INTJ',
    interests: [
      'Mechanistic interpretability in neural models',
      'Formal proof systems and logic puzzles',
      'Classical ambient synth records',
    ],
    goals: [
      'Publish an undergraduate paper interpreting attention circuits safely',
      'Find a dedicated technical collaborator for civic accessibility tooling',
    ],
    values: [
      'Admitting uncertainty before defending a hypothesis',
      'Quiet craftsmanship and verifiable rigor over hype',
      'Building technology that serves real human dignity',
    ],
    communicationStyle:
      'Prefers periodic unhurried written notes and focused 1-on-1 conversations over constant group messaging.',
    copingStyle:
      'Processes heavy academic stress alone first through quiet walks and organizing notes before talking things through.',
    conflictStyle:
      'Addresses disagreements calmly and directly once initial emotion settles, focusing on shared premises.',
    strengths: [
      'Structured systems architecture and clear mathematical proof decomposition',
      'Steady follow-through on hard long-horizon technical problems',
    ],
    growthAreas: [
      'Stepping back from solo tunnel vision to co-design around messy human stories',
      'Sharing rough incomplete drafts earlier with trusted collaborators',
    ],
    lookingFor: ['project', 'study', 'conversation'],
    lifeStory:
      'Spent a summer auditing faulty hospital triage heuristics and realized cleanly reasoned math only matters when you listen closely to people on the ground.',
    answeredCount: 16,
    availabilityWindows: ['weekday evenings', 'saturday afternoons'],
    isLoginPersona: true,
    personaTagline: 'Analytical planner, introverted, CS, wants ML research, processes stress alone.',
    orbSignature: { warmHex: '#EB6B3A', coolHex: '#34D1BF', facetedness: 0.92, energy: 0.34 },
  },
  {
    id: 'meera',
    displayName: 'Meera',
    email: 'meera@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Design & Social Innovation',
    year: '3rd year',
    mbti: 'ENFP',
    interests: [
      'Civic mutual-aid service design and community workshops',
      'Analogue zine printing and public art',
      'Adaptive street acoustics and accessible everyday tools',
    ],
    goals: [
      'Launch a campus social venture improving student peer support access',
      'Prototype tactile accessible study tools with an engineering partner',
    ],
    values: [
      'Human dignity and inclusive design rooted in lived stories',
      'Experimenting bravely with imperfect prototypes and learning openly',
      'Honesty delivered with warmth rather than clinical detachment',
    ],
    communicationStyle:
      'Expressive, brainstorm-friendly, likes quick voice memos paired with candid in-person studio debriefs.',
    copingStyle:
      'Talks stress through out loud with trusted people and sketches ideas to turn anxiety into concrete motion.',
    conflictStyle:
      'Raises tension early with empathy so unspoken resentment never hardens underneath teamwork.',
    strengths: [
      'Turning messy lived pain points into vivid prototypes and compelling stories',
      'Co-designing warmly with hesitant peers and creating psychological safety',
    ],
    growthAreas: [
      'Sustaining dry systems architecture and long-horizon milestone checklists',
      'Giving quiet thinkers extra breathing time before asking for a verdict',
    ],
    lookingFor: ['project', 'friend', 'conversation'],
    lifeStory:
      'Started a neighborhood repair cafe in first year and saw how fixing small broken objects opens conversations between strangers who otherwise never speak.',
    answeredCount: 16,
    availabilityWindows: ['weekday afternoons', 'weekday evenings'],
    isLoginPersona: true,
    personaTagline: 'Creative, adaptable, extroverted, Design, social venture, talks stress through.',
    orbSignature: { warmHex: '#FF8552', coolHex: '#6FB8B0', facetedness: 0.16, energy: 0.88 },
  },
  {
    id: 'kabir',
    displayName: 'Kabir',
    email: 'kabir@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Mechanical Engineering',
    year: '4th year',
    mbti: 'ISTP',
    interests: [
      'Precision hardware prototyping and CNC fabrication',
      'Assistive robotics mechanisms and tactile switches',
      'Long-distance gravel cycling at dawn',
    ],
    goals: [
      'Stay sharp for engineering placement interviews while keeping hands on real builds',
      'Co-build a durable physical assistive prototype with a design thinker',
    ],
    values: [
      'Showing up reliably and fixing what actually breaks over talking about it',
      'Practical simplicity and low-ego teamwork',
      'Keeping promises made to teammates when deadlines compress',
    ],
    communicationStyle:
      'Concise, grounded, prefers clear agendas and working side by side over sprawling abstract meetings.',
    copingStyle:
      'Processes stress physically by tuning hardware in the workshop or riding a quiet trail alone before returning calm.',
    conflictStyle:
      'Matter-of-fact and non-defensive; isolates mechanical failure modes instead of blaming teammates.',
    strengths: [
      'Rapid physical troubleshooting, CAD execution, and calm steadiness under deadline strain',
      'Grounded reliability that keeps ambitious teams anchored in reality',
    ],
    growthAreas: [
      'Articulating the broader human story behind technical prototypes in public critiques',
      'Opening up more spontaneously when a project is still speculative',
    ],
    lookingFor: ['project', 'study', 'friend'],
    lifeStory:
      'Rebuilt a salvaged scooter battery pack for a campus courier freshman fall; happiest when tools are laid neatly on a bench.',
    answeredCount: 16,
    availabilityWindows: ['early mornings', 'weekday afternoons'],
    isLoginPersona: true,
    personaTagline: 'Practical, dependable, Mechanical Eng, placement-focused plus side projects.',
    orbSignature: { warmHex: '#D97B48', coolHex: '#4FA9A2', facetedness: 0.78, energy: 0.45 },
  },
  {
    id: 'zoya',
    displayName: 'Zoya',
    email: 'zoya@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Psychology & Literature',
    year: '3rd year',
    mbti: 'INFJ',
    interests: [
      'Literary essays on memory and displacement',
      'Narrative psychology and trauma-informed peer listening',
      'Independent cinema and late-afternoon tea walks',
    ],
    goals: [
      'Complete an anthology of campus essays and train thoughtfully in peer counseling',
      'Find conversation partners who enjoy slow, unhurried questions without posturing',
    ],
    values: [
      'Emotional honesty and careful attention to unspoken nuance',
      'Intellectual humility: holding convictions firmly without shutting out complexity',
      'Human dignity over social performance or status comparison',
    ],
    communicationStyle:
      'Thoughtful, attentive listener who favors slow one-on-one conversation with real room for silence.',
    copingStyle:
      'Journals privately to sort tangled feelings first, then leans on one patient, steady listener.',
    conflictStyle:
      'Gentle and reflective; writes out what hurt clearly so dialogue heals rather than wounds.',
    strengths: [
      'Deep active listening, compassionate synthesis, and evocative long-form prose',
      'Reading relational undercurrents accurately without jumping to harsh verdicts',
    ],
    growthAreas: [
      'Defending personal time boundaries without feeling guilty',
      'Experimenting with bold unpolished ideas out loud before perfecting every phrase',
    ],
    lookingFor: ['conversation', 'friend'],
    lifeStory:
      'Volunteered at an evening listening helpline back home and learned that the right question leaves people feeling heard, never diagnosed.',
    answeredCount: 16,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    isLoginPersona: true,
    personaTagline: 'Reflective, values-driven, Psych/Literature, wants to write and counsel.',
    orbSignature: { warmHex: '#E88F6B', coolHex: '#34D1BF', facetedness: 0.44, energy: 0.36 },
  },
  {
    id: 'rohan',
    displayName: 'Rohan',
    email: 'rohan@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Business & Economics',
    year: '3rd year',
    mbti: 'ENTP',
    interests: [
      'Behavioral economics and urban housing policy debates',
      'Student venture teardowns and civic startup strategy',
      'Late-night espresso tastings and pickup squash',
    ],
    goals: [
      'Build an honest campus cooperative startup tackling textbook and logistics waste',
      'Keep sharp through fearless intellectual sparring with people from outside Business',
    ],
    values: [
      'Sharpening ideas through candid debate rather than polite avoidance',
      'Intellectual honesty over empty resume credentials',
      'Turning critiques into practical execution on campus',
    ],
    communicationStyle:
      'Fast, energetic, loves spirited live sparring and whiteboard back-and-forth with curious minds.',
    copingStyle:
      'Shakes off pressure through intense physical workouts and talking ideas through fast with sharp friends.',
    conflictStyle:
      'Direct and challenging on logic, while quickly respecting teammates who hold their ground calmly.',
    strengths: [
      'Connecting disparate markets, spotting strategic blind spots, and energizing stalled rooms',
      'Fearless questioning that cuts through vague politeness in venture plans',
    ],
    growthAreas: [
      'Slowing down to really listen before firing off a counter-argument',
      'Sitting patiently with emotional nuance when logic alone cannot solve a strain',
    ],
    lookingFor: ['conversation', 'project', 'friend'],
    lifeStory:
      'Grew up arguing fiscal policy across the family dinner table; learned later that the hardest skill is asking a question without preparing your rebuttal.',
    answeredCount: 16,
    availabilityWindows: ['weekday evenings', 'weekday afternoons'],
    isLoginPersona: true,
    personaTagline: 'Energetic debater, Business, entrepreneurial, loves intellectual sparring.',
    orbSignature: { warmHex: '#FF7A45', coolHex: '#52BFB5', facetedness: 0.56, energy: 0.94 },
  },
  {
    id: 'sam',
    displayName: 'Sam',
    email: 'sam@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Environmental Systems',
    year: '2nd year',
    mbti: 'ISFP',
    interests: [],
    goals: [],
    values: [],
    communicationStyle: '',
    copingStyle: '',
    conflictStyle: '',
    strengths: [],
    growthAreas: [],
    lookingFor: ['friend', 'study'],
    lifeStory: 'Just opened a HORIZON profile between studio classes to test out the concept.',
    answeredCount: 4, // Only the 4 MBTI axes answered -> demonstrates insufficient evidence!
    availabilityWindows: [],
    isLoginPersona: true,
    personaTagline: 'Just joined — only the required MBTI reflection answered so far.',
    orbSignature: { warmHex: '#FFB98A', coolHex: '#6FB8B0', facetedness: 0.35, energy: 0.5 },
  },

  // =========================================================================
  // 19 POOL MEMBERS (horizon demo students carefully calibrated per persona)
  // =========================================================================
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
  {
    id: 'elena',
    displayName: 'Elena Lindqvist',
    email: 'elena.lindqvist@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Comparative Literature & Ethics',
    year: '3rd year',
    mbti: 'INFP',
    interests: [
      'Essays on memory, silence, and contemporary ethics',
      'World cinema screenings and quiet botanical walks',
    ],
    goals: [
      'Edit an independent campus literary broadsheet and share unhurried late-evening talks',
    ],
    values: [
      'Emotional candor, nuanced attention, and dignity without status games',
      'Intellectual humility: letting hard books unsettle easy certainty',
    ],
    communicationStyle:
      'Unrushed letters and one-on-one walks where silence feels welcome rather than awkward.',
    copingStyle:
      'Writes privately to find the true shape of a hurt before talking softly with a trusted friend.',
    conflictStyle:
      'Gentle written clarity seeking understanding over winning.',
    strengths: ['Line-level editorial empathy and patient emotional presence'],
    growthAreas: ['Delegating operational deadlines early'],
    lookingFor: ['conversation', 'friend'],
    lifeStory: 'Keeps a pocket notebook solely for overheard phrases from train platforms across two continents.',
    answeredCount: 16,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#E88F6B', coolHex: '#34D1BF', facetedness: 0.36, energy: 0.32 },
  },
  {
    id: 'tomasz',
    displayName: 'Tomasz Zielinski',
    email: 'tomasz.z@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Theater & Cultural Journalism',
    year: '3rd year',
    mbti: 'ENFP',
    interests: [
      'Improvised physical theater and documentary radio',
      'City storytelling and midnight diner conversations',
    ],
    goals: [
      'Stage playful rough drafts and help thoughtful writers release unfinished ideas into the world',
    ],
    values: [
      'Human vulnerability paired with lightness so craft never turns rigid',
      'Deep respect for people who listen fiercely beneath noisy rooms',
    ],
    communicationStyle:
      'Warm, spontaneous, celebrates unfinished drafts and shares gentle curiosity openly.',
    copingStyle:
      'Rehearses ideas out loud with trusted listeners who steady him without rushing.',
    conflictStyle:
      'Openhearted check-ins valuing emotional repair and mutual boundaries.',
    strengths: [
      'Protecting playful creative risk-taking and setting liberating personal boundaries warmly',
      'Bringing lightness to overthinkers without trivializing deep sadness',
    ],
    growthAreas: ['Slowing down enough to preserve quiet written nuance'],
    lookingFor: ['conversation', 'friend'],
    lifeStory: 'Started an unpolished 3-minute monologue night so writers could hear imperfect pages breathe.',
    answeredCount: 15,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#FF9062', coolHex: '#4EC7BA', facetedness: 0.22, energy: 0.78 },
  },
  {
    id: 'meiling',
    displayName: 'Mei-Ling Zhou',
    email: 'meiling.zhou@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Neuroscience & Peer Counseling',
    year: '3rd year',
    mbti: 'ISFJ',
    interests: [
      'Trauma-informed campus peer counseling practicum',
      'Quiet tea walks and independent world cinema',
    ],
    goals: [
      'Share steady Sunday reading blocks on counseling ethics and build calm campus friendships',
    ],
    values: [
      'Quiet reliability, emotional nuance, and protecting confidentiality with care',
      'Humility in listening without trying to fix people hastily',
    ],
    communicationStyle:
      'Consistent calm presence, warm unhurried check-ins right on agreed evenings.',
    copingStyle:
      'Co-regulates gently through tea, walking, and steady patient listening.',
    conflictStyle:
      'Calm restorative honesty prioritizing mutual safety.',
    strengths: ['Grounded boundary setting, dependable follow-through, compassionate listening'],
    growthAreas: ['Taking louder improvisational leaps outside familiar routines'],
    lookingFor: ['friend', 'conversation', 'study'],
    lifeStory: 'Coordinates Sunday peer-supporter check-ins and grows herbs in recycled ceramic mugs.',
    answeredCount: 14,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#E09674', coolHex: '#5BBDB2', facetedness: 0.58, energy: 0.4 },
  },
  {
    id: 'zainab',
    displayName: 'Zainab Hassan',
    email: 'zainab.hassan@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Economics & Parliamentary Debate',
    year: '3rd year',
    mbti: 'ENTJ',
    interests: [
      'Urban housing economics and competitive policy sparring',
      'Early-stage marketplace unit economics and espresso brewing',
    ],
    goals: [
      'Debate municipal housing incentives and dissect student venture strategy with ruthless clarity',
    ],
    values: [
      'Testing every flattering story against real incentives and evidence',
      'Respecting minds who push back candidly without holding grudges',
    ],
    communicationStyle:
      'Rapid whiteboard questioning, structured rebuttals, energetic coffee table sprints.',
    copingStyle:
      'Hitting squash courts then sketching sharper trade-offs with equally fast thinkers.',
    conflictStyle:
      'Direct logic-first challenges followed cleanly by beer or espresso afterward.',
    strengths: ['Economic modeling, crisp rebuttal framing, tireless strategic rigor'],
    growthAreas: ['Softening tone when a conversation is primarily personal'],
    lookingFor: ['conversation', 'project', 'friend'],
    lifeStory: 'Won three regional debate finals and reads municipal transit budgets for leisure.',
    answeredCount: 15,
    availabilityWindows: ['weekday evenings', 'weekday afternoons'],
    orbSignature: { warmHex: '#FF7642', coolHex: '#4BB4A8', facetedness: 0.7, energy: 0.91 },
  },
  {
    id: 'marcus',
    displayName: 'Marcus Boateng',
    email: 'marcus.b@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Supply Chain & FinTech',
    year: '3rd year',
    mbti: 'ISTJ',
    interests: [
      'Circular campus logistics and textbook co-op unit economics',
      'Pickup basketball and spreadsheet optimization',
    ],
    goals: [
      'Launch a student co-op logistics pilot this semester with a bold venture strategist',
    ],
    values: [
      'Turning smart debate into tangible campus savings and dependable execution',
      'Listening carefully to edge-case friction before scaling',
    ],
    communicationStyle:
      'Sharp afternoon working sessions focused on next concrete milestones.',
    copingStyle:
      'Breaks pressure into crisp weekly operations targets and listens patiently before countering.',
    conflictStyle:
      'Balanced pragmatic candor; appreciates direct energy anchored in numbers.',
    strengths: [
      'Patient operational listening, vendor logistics, and steady analytical pacing',
      'Slowing fast founders down just enough to verify unit economics cleanly',
    ],
    growthAreas: ['Spontaneous external storytelling and sharp onstage debate sparring'],
    lookingFor: ['project', 'study'],
    lifeStory: 'Cut his intramural club travel budget in half freshman spring via shared van routing.',
    answeredCount: 14,
    availabilityWindows: ['weekday afternoons', 'weekday evenings'],
    orbSignature: { warmHex: '#DC7D4E', coolHex: '#5AB6AB', facetedness: 0.82, energy: 0.52 },
  },
  {
    id: 'chloe',
    displayName: 'Chloe Nakamura',
    email: 'chloe.nakamura@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Computational Linguistics',
    year: '4th year',
    mbti: 'INTP',
    interests: [
      'Syntax parsing across endangered languages and corpus curation',
      'Silent library study and cold-brew fermentation experiments',
    ],
    goals: [
      'Build clean Python parsing benchmarks alongside peers studying formal logic or CS',
    ],
    values: [
      'Curiosity unchained from hype and intellectual humility toward ambiguous data',
    ],
    communicationStyle:
      'Concise messages with annotated citations; comfortable working beside quiet companions.',
    copingStyle: 'Retreats into tidy documentation and music until clarity returns.',
    conflictStyle: 'Curious, calm, detaches ego cleanly from drafts.',
    strengths: ['Pattern recognition across messy symbolic systems'],
    growthAreas: ['Spontaneous networking at crowded mixers'],
    lookingFor: ['study', 'conversation'],
    lifeStory: 'Spent winter break digitizing 1960s dialect field cassettes for a rural archive.',
    answeredCount: 13,
    availabilityWindows: ['weekday evenings', 'saturday afternoons'],
    orbSignature: { warmHex: '#D67C54', coolHex: '#3AC8B8', facetedness: 0.88, energy: 0.3 },
  },
  {
    id: 'lucas',
    displayName: 'Lucas Costa',
    email: 'lucas.costa@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Sound Arts & Media Design',
    year: '2nd year',
    mbti: 'ENFP',
    interests: [
      'Spatial field recording and public art installations',
      'Community street festivals and experimental typography',
    ],
    goals: [
      'Design a listening installation capturing quiet corners of campus life',
    ],
    values: [
      'Playful bold curiosity and generous hospitality for overlooked voices',
    ],
    communicationStyle: 'Warm, visual, sends field-audio snippets instead of bullet lists.',
    copingStyle: 'Walks through busy neighborhoods recording street music and talks openly.',
    conflictStyle: 'Empathy-first check-ins keeping collaborative flow intact.',
    strengths: ['Acoustic atmosphere sensing and spontaneous ideation'],
    growthAreas: ['Long-term file organization and strict weekly timelines'],
    lookingFor: ['friend', 'project'],
    lifeStory: 'Recorded seventy distinct campus library door clicks to build a rhythm sample library.',
    answeredCount: 13,
    availabilityWindows: ['weekday afternoons', 'sunday afternoons'],
    orbSignature: { warmHex: '#FF8A5B', coolHex: '#63C2B6', facetedness: 0.24, energy: 0.82 },
  },
  {
    id: 'priya',
    displayName: 'Priya Subramanian',
    email: 'priya.s@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Bioethics & Public Health',
    year: '4th year',
    mbti: 'INFJ',
    interests: [
      'Equitable clinic triage ethics and medical humanities essays',
      'Slow Sunday cooking and community clinics',
    ],
    goals: [
      'Co-author clear ethical design guidelines with builders creating healthcare or campus tools',
    ],
    values: [
      'Dignity of patients over efficiency shortcuts',
      'Calm intellectual humility and deep listening',
    ],
    communicationStyle: 'Warm deliberate prose; appreciates unhurried depth over hurried group pings.',
    copingStyle: 'Turns stress into reflection walks and quiet debriefs with trusted friends.',
    conflictStyle: 'Principled calm candor focused on human impact.',
    strengths: ['Ethical foresight and compassionate cross-disciplinary translation'],
    growthAreas: ['Over-committing to advisory committees'],
    lookingFor: ['conversation', 'project', 'friend'],
    lifeStory: 'Shadowed rural clinic nurses during gap year before studying how software changes triage empathy.',
    answeredCount: 15,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#E5825E', coolHex: '#43BFB2', facetedness: 0.55, energy: 0.44 },
  },
  {
    id: 'leo',
    displayName: 'Leo Vance',
    email: 'leo.vance@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Industrial Design',
    year: '3rd year',
    mbti: 'ISFP',
    interests: [
      'Tactile assistive furniture, bamboo joinery, and physical mockups',
      'Cycling and botanical sketching',
    ],
    goals: [
      'Pair clean ergonomic shell forms with robust mechanical internals from an engineer',
    ],
    values: ['Hands-on craft honesty over fragile glossy renders'],
    communicationStyle: 'Shows foam prototypes early rather than long pitch decks.',
    copingStyle: 'Resets with quiet hand carving and short solo rides.',
    conflictStyle: 'Direct gentle studio critique looking at the artifact.',
    strengths: ['Tactile ergonomics and rapid physical form-finding'],
    growthAreas: ['Thermal/stress load math calculations'],
    lookingFor: ['project', 'friend'],
    lifeStory: 'Built his own wooden desk lamp with weighted brass counterweight in first year.',
    answeredCount: 14,
    availabilityWindows: ['weekday afternoons', 'early mornings'],
    orbSignature: { warmHex: '#E68356', coolHex: '#59B0A6', facetedness: 0.34, energy: 0.48 },
  },
  {
    id: 'hana',
    displayName: 'Hana Takahashi',
    email: 'hana.t@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Architecture & Environmental Design',
    year: '3rd year',
    mbti: 'INTJ',
    interests: [
      'Passive solar daylighting and timber urban housing',
      'Minimalist acoustic rooms and tea ceremony',
    ],
    goals: [
      'Exchange careful architectural critiques and find quiet focused study partners',
    ],
    values: [
      'Calm craftsmanship, honest materials, and unhurried focus',
    ],
    communicationStyle: 'Quiet, clear, likes working side by side in evening studio silence.',
    copingStyle: 'Organizes workspace cleanly and needs quiet space before socializing.',
    conflictStyle: 'Calm direct critique anchored in principles.',
    strengths: ['Spatial clarity and structured studio rigor'],
    growthAreas: ['Loosening perfectionism during early brainstorms'],
    lookingFor: ['study', 'conversation'],
    lifeStory: 'Measured daylight angles across twelve old dorm stairwells to sketch better study nooks.',
    answeredCount: 14,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#D9724B', coolHex: '#46ADA3', facetedness: 0.89, energy: 0.29 },
  },
  {
    id: 'matteo',
    displayName: 'Matteo Bellini',
    email: 'matteo.b@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Philosophy & Political Theory',
    year: '3rd year',
    mbti: 'ENTP',
    interests: [
      'Civic pluralism debates, cooperative governance, and film theory',
      'Espresso tinkering and late-night seminar discussions',
    ],
    goals: [
      'Find curious peers ready for rigorous unpretentious debates across humanities and business',
    ],
    values: [
      'Intellectual courage paired with genuine openness to changing minds',
    ],
    communicationStyle: 'Lively conversationalist who welcomes pointed pushback and playful analogies.',
    copingStyle: 'Debriefs pressure over coffee and fast-paced ideation walks.',
    conflictStyle: 'Candid philosophical sparring softened by humor.',
    strengths: ['Connecting abstract political theory to modern cooperative projects'],
    growthAreas: ['Finishing detailed scheduling tables on time'],
    lookingFor: ['conversation', 'friend'],
    lifeStory: 'Runs an informal Sunday reading room where laptops stay shut for two hours straight.',
    answeredCount: 14,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#FF814C', coolHex: '#5BB6AC', facetedness: 0.52, energy: 0.84 },
  },
  {
    id: 'sara',
    displayName: 'Sara Lindstrom',
    email: 'sara.lindstrom@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Biomedical Engineering',
    year: '4th year',
    mbti: 'ISFJ',
    interests: [
      'Low-cost diagnostic devices and clinical usability',
      'Community baking and quiet morning swims',
    ],
    goals: [
      'Run dependable morning study & placement prep with grounded 4th-year engineers',
    ],
    values: [
      'Dependable service and listening gently to patient reality',
    ],
    communicationStyle: 'Clear kind agendas with predictable early-morning check-ins.',
    copingStyle: 'Steady routine, swimming laps, and patient calm conversations.',
    conflictStyle: 'Gentle clarity ensuring no voice feels steamrolled.',
    strengths: ['Methodical device testing and supportive teammate reliability'],
    growthAreas: ['Speaking up forcefully in noisy competitive meetings'],
    lookingFor: ['study', 'project', 'friend'],
    lifeStory: 'Spent a semester repairing infusion pumps in regional clinics and kept every field note.',
    answeredCount: 15,
    availabilityWindows: ['early mornings', 'weekday afternoons'],
    orbSignature: { warmHex: '#DE8864', coolHex: '#59C2B6', facetedness: 0.62, energy: 0.42 },
  },
  {
    id: 'omar',
    displayName: 'Omar Farooq',
    email: 'omar.farooq@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Economics & Civic Policy',
    year: '3rd year',
    mbti: 'ENFJ',
    interests: [
      'Cooperative campus micro-enterprises and public transit equity',
      'Documentary photography theory and squash',
    ],
    goals: [
      'Connect business strategy with humane city cooperatives across campus departments',
    ],
    values: [
      'Shared prosperity, direct candor, and listening beneath loud slogans',
    ],
    communicationStyle: 'Warm, structured facilitator who balances brisk debate with careful reflection.',
    copingStyle: 'Talks challenges through constructively while giving introverted partners space.',
    conflictStyle: 'Direct empathy focusing on practical shared goals.',
    strengths: ['Coalition building, clear stakeholder alignment, constructive energy'],
    growthAreas: ['Resisting the urge to over-smooth healthy intellectual friction'],
    lookingFor: ['project', 'conversation', 'friend'],
    lifeStory: 'Helped launch an inter-college food co-op cutting dining surplus by partnering with student farms.',
    answeredCount: 15,
    availabilityWindows: ['weekday afternoons', 'weekday evenings'],
    orbSignature: { warmHex: '#F27C49', coolHex: '#43C2B4', facetedness: 0.48, energy: 0.74 },
  },
  {
    id: 'noah_k',
    displayName: 'Noah Kim',
    email: 'noah.kim@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Statistics & Music Theory',
    year: '2nd year',
    mbti: 'INTP',
    interests: [
      'Generative counterpoint harmony and statistical modeling',
      'Late-night piano improvisation',
    ],
    goals: [
      'Explore analytical and creative intersections with curious friends across campus',
    ],
    values: ['Curiosity without snobbery and quiet patient listening'],
    communicationStyle: 'Sparse thoughtful texts balanced by immersive jam or study sessions.',
    copingStyle: 'Solitude at a piano keyboard followed by relaxed conversation.',
    conflictStyle: 'Calm detached questioning.',
    strengths: ['Quantitative intuition coupled with harmonic ear'],
    growthAreas: ['Sticking closely to external commercial pitches'],
    lookingFor: ['friend', 'study', 'conversation'],
    lifeStory: 'Wrote a Python Markov model for Bach chorales just to understand why his ear preferred one cadence.',
    answeredCount: 13,
    availabilityWindows: ['weekday evenings', 'sunday afternoons'],
    orbSignature: { warmHex: '#D87D56', coolHex: '#4EC2B4', facetedness: 0.76, energy: 0.46 },
  },
  {
    id: 'isabel',
    displayName: 'Isabel Reyes',
    email: 'isabel.reyes@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Cognitive Science & Art',
    year: '3rd year',
    mbti: 'INFJ',
    interests: [
      'Visual perception, expressive calligraphy, and contemplative ethics',
      'Quiet museum afternoons',
    ],
    goals: [
      'Collaborate on humane educational visuals and slow substantive conversations',
    ],
    values: ['Honesty, careful observation, and compassion without sentimentality'],
    communicationStyle: 'Warm concise messages and attentive face-to-face dialogues.',
    copingStyle: 'Draws calmly in a sketchbook before seeking one steady sounding board.',
    conflictStyle: 'Thoughtful gentle candor.',
    strengths: ['Synthesizing cognitive science diagrams with intuitive clarity'],
    growthAreas: ['Promoting work quickly in large group settings'],
    lookingFor: ['conversation', 'friend', 'project'],
    lifeStory: 'Maintains a visual glossary translating tough cognitive neuroscience papers into ink sketches.',
    answeredCount: 14,
    availabilityWindows: ['weekday afternoons', 'sunday afternoons'],
    orbSignature: { warmHex: '#E58A66', coolHex: '#4AC7BA', facetedness: 0.46, energy: 0.4 },
  },
  {
    id: 'tariq',
    displayName: 'Tariq Al-Jamil',
    email: 'tariq.j@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Electrical & Computer Engineering',
    year: '4th year',
    mbti: 'ISTP',
    interests: [
      'Embedded sensor boards, low-power firmware, and tactile hardware',
      'Technical placement whiteboarding and evening espresso',
    ],
    goals: [
      'Run sharp embedded-hardware interview prep and fabricate reliable sensor rigs',
    ],
    values: ['Dependable engineering honesty and respecting teammates’ quiet focus'],
    communicationStyle: 'Direct pragmatic updates without fluff.',
    copingStyle: 'Recharges through focused debugging and quiet walks.',
    conflictStyle: 'Calm objective troubleshooting.',
    strengths: ['Hardware bring-up, concise debugging clarity under pressure'],
    growthAreas: ['Framing high-level business market strategy'],
    lookingFor: ['project', 'study'],
    lifeStory: 'Debugged an autonomous weather balloon transceiver by soldering on the dorm desk at 2am.',
    answeredCount: 14,
    availabilityWindows: ['early mornings', 'weekday evenings'],
    orbSignature: { warmHex: '#DD7849', coolHex: '#47ABA0', facetedness: 0.84, energy: 0.46 },
  },
  {
    id: 'claire',
    displayName: 'Claire Dubois',
    email: 'claire.dubois@demo.horizon.edu',
    university: DEMO_UNIVERSITY_NAME,
    program: 'Environmental Ethics & Design',
    year: '3rd year',
    mbti: 'ENFJ',
    interests: [
      'Circular materials, mutual-aid campus kitchens, and slow journalism',
      'Film photography theory and trail hiking',
    ],
    goals: [
      'Grow community sustainability ventures with grounded engineers and thoughtful designers',
    ],
    values: ['Everyday dignity, open communication, and collaborative trust'],
    communicationStyle: 'Clear supportive notes paired with energetic creative work sessions.',
    copingStyle: 'Talks stress through constructively while listening closely to quiet peers.',
    conflictStyle: 'Empathy plus clear constructive problem-solving.',
    strengths: ['Bridging human community goals with clear weekly structure'],
    growthAreas: ['Saying no cleanly when too many initiatives ask at once'],
    lookingFor: ['project', 'friend', 'conversation'],
    lifeStory: 'Turned discarded cafeteria citrus peels into workshop dye samples for campus zines.',
    answeredCount: 15,
    availabilityWindows: ['weekday afternoons', 'saturday afternoons'],
    orbSignature: { warmHex: '#F38457', coolHex: '#50C7BA', facetedness: 0.4, energy: 0.72 },
  },
];

export const DEMO_STUDENTS: StudentProfile[] = RAW_DEMO_STUDENTS.map(
  hydrateStudentWithAssessmentDepth
);

export const DEMO_LOGIN_PERSONAS: StudentProfile[] = DEMO_STUDENTS.filter(
  (student) => student.isLoginPersona
);

export function findStudentById(id: string): StudentProfile | undefined {
  return DEMO_STUDENTS.find((student) => student.id === id);
}
