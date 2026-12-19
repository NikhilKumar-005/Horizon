import type { StudentProfile } from '../types/horizon';

const STOPWORDS = new Set([
  'about', 'across', 'after', 'along', 'also', 'always', 'among', 'and', 'another', 'around',
  'because', 'before', 'being', 'between', 'both', 'build', 'built', 'clean', 'clear',
  'comes', 'could', 'deep', 'doing', 'each', 'early', 'else', 'even', 'every', 'everyone',
  'feeling', 'find', 'first', 'focus', 'from', 'good', 'great', 'grounded', 'hard', 'having',
  'helps', 'here', 'high', 'honest', 'into', 'just', 'keep', 'keeps', 'kind', 'last', 'later',
  'learn', 'less', 'like', 'likes', 'little', 'long', 'looking', 'makes', 'making', 'many',
  'more', 'most', 'much', 'need', 'needs', 'never', 'only', 'open', 'other', 'others', 'over',
  'paired', 'part', 'people', 'person', 'places', 'real', 'really', 'rather', 'right', 'same',
  'share', 'shared', 'side', 'slow', 'small', 'some', 'someone', 'something', 'spend', 'steady',
  'still', 'such', 'sure', 'take', 'takes', 'than', 'that', 'their', 'them', 'then', 'there',
  'these', 'they', 'thing', 'things', 'think', 'thinking', 'this', 'those', 'though', 'through',
  'time', 'together', 'turn', 'turning', 'under', 'until', 'very', 'want', 'wants', 'ways',
  'well', 'what', 'when', 'where', 'which', 'while', 'with', 'without', 'work', 'working',
  'would', 'year', 'your', 'zero',
]);

export function tokenizeConcepts(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/[\s-]+/)
        .map((w) => w.trim())
        .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
    )
  );
}

const CONCEPT_GROUPS: Record<string, string[]> = {
  ml_interpretability: [
    'interpretability', 'neural', 'machine', 'learning', 'attention', 'circuits',
    'epistemic', 'models', 'algorithm', 'algorithms', 'probability', 'math', 'formal', 'proof', 'logic',
  ],
  civic_design: [
    'accessibility', 'assistive', 'screen-reader', 'civic', 'mutual-aid', 'community',
    'inclusive', 'participatory', 'equitable', 'venture', 'design', 'social', 'service',
  ],
  hardware_craft: [
    'hardware', 'robotics', 'cnc', 'machining', 'fabrication', 'cad', 'physical',
    'ergonomic', 'prototyping', 'prototypes', 'firmware', 'sensor', 'mechanical', 'joinery',
  ],
  literary_counseling: [
    'literature', 'essays', 'writing', 'narrative', 'psychology', 'counseling',
    'listening', 'cinema', 'ethics', 'trauma-informed', 'poetry', 'storytelling',
  ],
  economics_debate: [
    'economics', 'policy', 'debate', 'sparring', 'cooperative', 'housing',
    'marketplace', 'venture', 'strategy', 'governance', 'fiscal', 'fintech', 'logistics',
  ],
  contemplative_hobbies: [
    'ambient', 'piano', 'synth', 'records', 'reading', 'walks', 'tea', 'espresso', 'cycling', 'gravel', 'running',
  ],
};

export function extractSemanticDomains(texts: string[]): string[] {
  const joined = texts.join(' ').toLowerCase();
  const matched: string[] = [];
  for (const [domain, words] of Object.entries(CONCEPT_GROUPS)) {
    if (words.some((w) => joined.includes(w))) {
      matched.push(domain);
    }
  }
  return matched;
}

export type ValueAxis =
  | 'humility'
  | 'craft_rigor'
  | 'human_dignity'
  | 'candor_debate'
  | 'reliability'
  | 'experimentation'
  | 'hustle_aggression';

const VALUE_PATTERNS: Record<ValueAxis, RegExp> = {
  humility: /humil|uncertain|admit|counterexample|changing mind|without ego|low-ego|wrong|listen|complex/i,
  craft_rigor: /craft|rigor|verif|precision|patience|quiet focus|careful|fundamentals|prepare/i,
  human_dignity: /dignity|inclusive|empath|lived|care|safety|patient|healing|nuance|human/i,
  candor_debate: /candor|honest|direct|debate|sparring|push back|critique|premise|challenging/i,
  reliability: /reliab|commit|promise|show.*up|dependab|follow.*through|practical|fix/i,
  experimentation: /experiment|playful|brave|prototype|speculat|sketch|imperfect|curios/i,
  hustle_aggression: /winning debates|aggressively first|defending loudly|hustle|beat leaderboard|consensus slows/i,
};

export function detectValueAxes(profile: StudentProfile): ValueAxis[] {
  const text = [...profile.values, ...profile.goals, profile.conflictStyle].join(' ');
  const axes: ValueAxis[] = [];
  for (const [axis, rx] of Object.entries(VALUE_PATTERNS) as [ValueAxis, RegExp][]) {
    if (rx.test(text)) axes.push(axis);
  }
  return axes;
}

export type CopingMode = 'needs_space' | 'talks_out' | 'patient_listener' | 'physical_reset' | 'pushy_urgent';

export function detectCopingProfile(text: string): Set<CopingMode> {
  const modes = new Set<CopingMode>();
  const needsSpace =
    /alone|space|solit(?:ude|ary)|private|notebook|quiet walk|re-read|organize|journal|thirty quiet/i.test(text);
  if (needsSpace) {
    modes.add('needs_space');
  }
  const delayedTalking = /before talking/i.test(text);
  if (
    /out loud|talk.*through|vent|rehearses.*loud|debrief|\btalks?\s+(?:stress|it)\s+out\b/i.test(
      text
    ) &&
    !(needsSpace && delayedTalking)
  ) {
    modes.add('talks_out');
  }
  if (/patient|listen|sounding board|without interrupting|without rushing|never rush|breathing room|steady.*space/i.test(text)) {
    modes.add('patient_listener');
  }
  if (/ride|trail|bench|workout|squash|swim|running|carving|hardware/i.test(text)) {
    modes.add('physical_reset');
  }
  if (/confront.*immediately|react on the spot|urgent check-in|pushes/i.test(text)) {
    modes.add('pushy_urgent');
  }
  return modes;
}

export type CommCadence = 'periodic_deep' | 'structured_concise' | 'expressive_live' | 'constant_urgent';

export function detectCommCadence(text: string): CommCadence {
  if (/constant|expecting immediate|all hours|rapid-fire pings/i.test(text)) return 'constant_urgent';
  if (/expressive|voice memo|spontaneous|lively|whiteboard|brainstorm/i.test(text)) return 'expressive_live';
  if (/concise|agenda|checklist|scheduled|pragmatic|punctual|working session/i.test(text)) {
    return 'structured_concise';
  }
  return 'periodic_deep';
}

export function detectStrengthGrowthBridge(provider: StudentProfile, receiver: StudentProfile): {
  strengthQuote: string;
  growthQuote: string;
  overlapTerms: string[];
} | null {
  const sText = [...provider.strengths, ...provider.goals].join(' ');
  const gText = [...receiver.growthAreas, ...receiver.goals].join(' ');
  const sTokens = tokenizeConcepts(sText);
  const gTokens = new Set(tokenizeConcepts(gText));

  // Explicit semantic bridges matching complementary student pairings
  const SEMANTIC_BRIDGES: Array<{ give: RegExp; need: RegExp; tag: string }> = [
    {
      give: /interview|human|story|translating|lived|empath|narrative|prototyp/i,
      need: /human|messy|rough|pitch|abstract|story|non-technical/i,
      tag: 'human framing & storytelling',
    },
    {
      give: /architect|algorithm|optimization|proof|system|math|financial|data|milestone/i,
      need: /architecture|optimization|spreadsheet|financial|checklist|milestone|stress load/i,
      tag: 'systems & operational structure',
    },
    {
      give: /hardware|cad|mechanical|bench|troubleshooting|firm|fabrication/i,
      need: /prototype|mechanical|internals|assistive|hardware|build/i,
      tag: 'hardware fabrication',
    },
    {
      give: /listening|patience|quiet|nuance|empath|boundar/i,
      need: /listen|nuance|patience|rushing|boundar|counter/i,
      tag: 'attentive patience & depth',
    },
    {
      give: /playful|spontaneous|bold|energy|sparring|strategy|framing/i,
      need: /overthink|unpolished|spontaneous|sparring|bold|risk|pitch/i,
      tag: 'bold creative momentum',
    },
  ];

  for (const bridge of SEMANTIC_BRIDGES) {
    const sQuote = provider.strengths.find((s) => bridge.give.test(s)) || provider.goals.find((g) => bridge.give.test(g));
    const gQuote =
      receiver.growthAreas.find((g) => bridge.need.test(g)) ||
      receiver.goals.find((g) => bridge.need.test(g));
    if (sQuote && gQuote) {
      return {
        strengthQuote: sQuote,
        growthQuote: gQuote,
        overlapTerms: [bridge.tag],
      };
    }
  }

  const shared = sTokens.filter((t) => gTokens.has(t));
  if (shared.length > 0 && provider.strengths[0] && (receiver.growthAreas[0] || receiver.goals[0])) {
    return {
      strengthQuote: provider.strengths[0],
      growthQuote: receiver.growthAreas[0] || receiver.goals[0],
      overlapTerms: shared.slice(0, 2),
    };
  }

  return null;
}
