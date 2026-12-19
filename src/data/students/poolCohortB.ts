import type { StudentProfile } from '../../types/horizon';
import { DEMO_UNIVERSITY_NAME } from './loginPersonas';

export const POOL_COHORT_B: StudentProfile[] = [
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
];
