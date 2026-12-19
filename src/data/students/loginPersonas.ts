import type { StudentProfile } from '../../types/horizon';

export const DEMO_UNIVERSITY_NAME = 'Horizon Demo University' as const;

export const LOGIN_PERSONA_PROFILES: StudentProfile[] = [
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
];
