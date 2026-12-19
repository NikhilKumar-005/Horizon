import type { StudentProfile } from '../types/horizon';

export type ChatIntent =
  | 'greeting'
  | 'study'
  | 'project'
  | 'values'
  | 'stress'
  | 'hobby'
  | 'goodbye'
  | 'general';

export function classifyChatIntent(message: string): ChatIntent {
  const clean = message.trim().toLowerCase();
  if (!clean) return 'general';
  if (/^(hi|hey|hello|yo|hiya|good morning|good afternoon|good evening|nice to meet)\b/.test(clean) && clean.length < 48) {
    return 'greeting';
  }
  if (/\b(bye|goodbye|see you|see ya|gotta go|catch you|heading out|talk soon)\b/.test(clean)) {
    return 'goodbye';
  }
  if (/\b(stress|stressed|overwhelm|burnout|anxious|deadline|overload|cope|coping|hard week|exhausted|recharge)\b/.test(clean)) {
    return 'stress';
  }
  if (/\b(project|build|prototype|venture|startup|hack|collaborat|co-build|ship|tool|team)\b/.test(clean)) {
    return 'project';
  }
  if (/\b(study|studying|library|exam|midterm|class|coursework|reading|paper|thesis|pset|notes)\b/.test(clean)) {
    return 'study';
  }
  if (/\b(value|values|matter|care|honest|principle|ethics|humility|believe|respect|disagree|conflict)\b/.test(clean)) {
    return 'values';
  }
  if (/\b(hobby|hobbies|music|book|film|cinema|coffee|tea|walk|cycle|cycling|zine|synth|free time|weekend)\b/.test(clean)) {
    return 'hobby';
  }
  return 'general';
}

const PERSONA_BRANCHED_SCRIPTS: Record<string, Partial<Record<ChatIntent, string[]>>> = {
  aarav: {
    greeting: [
      'Hey — glad our paths surfaced here. I usually keep conversations small and intentional, so starting with one real thread works well for me.',
      'Hi there. Always refreshing to talk about how people actually think rather than trading resumes first.',
    ],
    project: [
      'Right now I’m focused on mechanistic interpretability in neural models and building practical civic accessibility tooling. Having someone who challenges assumptions cleanly from day one makes a huge difference.',
    ],
    study: [
      'I’m happiest working beside someone in quiet stretch blocks during weekday evenings or Saturday afternoons, then stepping back to dissect where a proof or idea holds up.',
    ],
    stress: [
      'When midterms stack up, I honestly need thirty quiet minutes on a walk with my notes before I’m any good at talking it through — once things settle, direct calm dialogue helps most.',
    ],
    values: [
      'Admitting an assumption missed early feels far cleaner than protecting ego around it. That kind of intellectual humility is probably the first thing I notice in someone.',
    ],
    hobby: [
      'Outside coursework it’s mostly ambient synth records, formal logic puzzles, and late tea-house reading breaks to reset my focus.',
    ],
    goodbye: [
      'Great talking through this — take care of your week, and I’m around weekday evenings whenever another thread comes up.',
    ],
  },
  meera: {
    greeting: [
      'Hey! Really happy we got introduced — HORIZON pulled out such interesting common ground between us. What’s been keeping your curiosity busy this week?',
    ],
    project: [
      'I’m trying to turn campus peer support and accessible daily tools from messy lived stories into real working prototypes. If someone brings steady systems structure while I prototype fast, we move twice as cleanly.',
    ],
    study: [
      'Truthfully I focus best when study sprints have a twenty-minute coffee debrief afterward to compare sketches and test whether our ideas actually make sense to real students.',
    ],
    stress: [
      'When weight piles up, I talk things out loud with someone I trust or grab butcher paper to sketch my way out of overwhelm — quiet isolation for too long just makes my brain spin faster.',
    ],
    values: [
      'Warmth and honesty shouldn’t cancel each other out. Naming awkward friction early kindly keeps a team healthy instead of letting resentment harden underneath.',
    ],
    hobby: [
      'Lately I’ve been printing small analogue zines, running a repair-style community table, and wandering campus listening for acoustic spaces that feel calm.',
    ],
    goodbye: [
      'Loved chatting! Hope the rest of your week feels spacious — catch you around the studio soon.',
    ],
  },
  kabir: {
    greeting: [
      'Hey there. Good to meet you — I prefer direct, relaxed catch-ups over small talk, so feel free to jump straight into whatever you’re thinking about.',
    ],
    project: [
      'Most of my spare hours go toward physical hardware builds and assistive robotics switches alongside prep for engineering placements. Give me an ugly problem with real physical constraints and I’m in.',
    ],
    study: [
      'Early mornings or weekday afternoons in the shop or library work best for me — working side by side with clear targets beats long meandering planning meetings every time.',
    ],
    stress: [
      'When deadlines clamp down I usually step into the machine shop to tune something concrete or ride a quiet gravel trail before coming back steady.',
    ],
    values: [
      'Showing up on time and fixing what actually broke speaks louder to me than big pitches. Low-ego teamwork makes hard builds genuinely enjoyable.',
    ],
    hobby: [
      'Dawn gravel rides, tinkering with tactile mechanical switches, and keeping my workbench ridiculously organized whenever coursework slows down.',
    ],
    goodbye: [
      'Sounds solid — catch you later, and good luck getting through this week’s deadlines cleanly.',
    ],
  },
  zoya: {
    greeting: [
      'Hi — thank you for reaching out first. I love conversations that don’t rush past the real question underneath.',
    ],
    study: [
      'Most of my energy right now goes into literary essays on memory and peer-listening training — quiet Sunday afternoon reading sessions with an unhurried tea walk afterward feel ideal.',
    ],
    values: [
      'Careful honesty matters deeply to me: leaving room for someone’s contradiction without rushing to label or fix them right away.',
    ],
    stress: [
      'When I hit overload I write privately in a notebook until tangled feelings settle into plain words, then one steady friend who just listens makes all the difference.',
    ],
    hobby: [
      'Slow independent cinema, annotated short-story collections, and long twilight walks around the quieter side of campus.',
    ],
    goodbye: [
      'Warmly appreciated this conversation — hope your evening stays gentle and unhurried.',
    ],
  },
  rohan: {
    greeting: [
      'Hey! Always up for testing a bold thesis or swapping honest takes on what’s actually broken around campus.',
    ],
    project: [
      'I’m constantly tearing down civic startup models and urban housing policy tradeoffs — give me a thoughtful skeptic who’ll poke real holes in an assumption without making it personal.',
    ],
    values: [
      'Open intellectual pushback is how you respect someone’s mind. If we both leave an argument sharper and still want to grab food afterward, that’s a win.',
    ],
    stress: [
      'I burn pressure off by reframing the bottleneck aloud at a whiteboard or going for a fast run until my head clears.',
    ],
    goodbye: [
      'Great sparring with you — catch you next time you want to stress-test an idea.',
    ],
  },
};

function sanitizeFirstClause(text: string, fallback: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallback;
  const first = cleaned.split(/[.!?]/)[0]?.trim() || cleaned;
  return first.charAt(0).toLowerCase() + first.slice(1);
}

function toGerundPhrase(text: string, fallback: string): string {
  const base = sanitizeFirstClause(text, fallback);
  return base
    .replace(/^steps\b/, 'stepping')
    .replace(/^processes\b/, 'processing')
    .replace(/^talks\b/, 'talking')
    .replace(/^journals\b/, 'journaling')
    .replace(/^writes\b/, 'writing')
    .replace(/^takes\b/, 'taking')
    .replace(/^balances\b/, 'balancing')
    .replace(/^steers\b/, 'steering')
    .replace(/^recharges\b/, 'recharging')
    .replace(/^handles\b/, 'handling');
}

/**
 * Generates a grounded, offline scripted persona reply in 1-3 natural sentences,
 * citing only fields present on candidate. Never invents contact details or external facts.
 */
export function generateScriptedPersonaReply(
  candidate: StudentProfile,
  userMessage: string,
  turnCount: number
): string {
  const intent = classifyChatIntent(userMessage);
  const customList = PERSONA_BRANCHED_SCRIPTS[candidate.id]?.[intent];
  if (customList && customList.length > 0) {
    return customList[turnCount % customList.length];
  }

  const interest = candidate.interests[0] ?? `${candidate.program} explorations`;
  const goal = candidate.goals[0] ?? `staying grounded through ${candidate.year}`;
  const value = candidate.values[0] ?? 'staying honest and steady with people';
  const windows =
    candidate.availabilityWindows.length > 0
      ? candidate.availabilityWindows.join(' or ')
      : 'late afternoons';

  switch (intent) {
    case 'greeting':
      return `Hey — nice to connect here! I’m in ${candidate.program} (${candidate.year}), aiming right now to ${sanitizeFirstClause(goal, candidate.program)}. What’s been taking most of your attention this week?`;
    case 'study':
      return `Studying tends to click best for me around ${windows}. Lately I’m working toward trying to ${sanitizeFirstClause(goal, candidate.program)} — how do you like pacing longer sessions?`;
    case 'project':
      return `On projects I keep coming back to ${interest.toLowerCase()}, hoping to ${sanitizeFirstClause(goal, 'ship concrete builds')}. How do you prefer splitting early messy ideas from execution?`;
    case 'values':
      return `One thing I try to protect is ${sanitizeFirstClause(value, 'sincere communication')}. Especially around friction, what steadies things for me is ${toGerundPhrase(candidate.conflictStyle, 'staying candid and calm')}.`;
    case 'stress':
      return `When deadlines stack up, what helps me reset most is ${toGerundPhrase(candidate.copingStyle, 'taking quiet room first')}. What actually helps you decompress when a week gets heavy?`;
    case 'hobby':
      return `Outside classes I spend a lot of energy around ${candidate.interests.slice(0, 2).join(' and ').toLowerCase() || candidate.program}. What pulls you into a weekend without checking the clock?`;
    case 'goodbye':
      return `Really glad we caught up for a few minutes — take care with the rest of your week around ${candidate.university}!`;
    default: {
      const storySnippet = candidate.lifeStory
        ? `A big touchstone for me: ${candidate.lifeStory}`
        : `Right now I care most about ${sanitizeFirstClause(value, candidate.program)}.`;
      return turnCount % 2 === 0
        ? `That resonates with how I approach things in ${candidate.program}. ${storySnippet}`
        : `With my schedule usually open during ${windows}, I’d love hearing what drew you toward ${interest.toLowerCase()} or how you work when things get noisy.`;
    }
  }
}
