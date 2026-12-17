import { GUIDE_STANCE_BANK } from '../engine/guideFallback';
import type {
  InsightTheme,
  InsightVisibility,
  MbtiAssessmentProfile,
  MbtiClarity,
  MbtiDimension,
  MbtiPole,
  StancePosition,
  StudentInsight,
  StudentProfile,
  StudentStance,
} from '../engine/types';

interface StanceSpec {
  id: string;
  position: StancePosition;
  reasoning: string;
  visibility?: InsightVisibility;
}

interface InsightSpec {
  theme: InsightTheme;
  interpretation: string;
  quote: string;
  visibility: InsightVisibility;
  confirmed?: boolean;
}

export interface RichStudentSupplement {
  disputed?: MbtiDimension[];
  contextNotes?: { questionId: string; prompt: string; note: string }[];
  insights: InsightSpec[];
  stances: StanceSpec[];
  guideHighlights: string[];
}

function makeMbtiProfile(
  mbti: string,
  disputed: MbtiDimension[] = [],
  contextNotes: { questionId: string; prompt: string; note: string }[] = []
): MbtiAssessmentProfile {
  const letters = mbti.length === 4 ? mbti : 'XXXX';
  const mapDim = (
    dim: MbtiDimension,
    ch: string,
    left: Exclude<MbtiPole, 'X'>,
    clarity: MbtiClarity
  ) => ({
    pole: (ch === left || ch === 'X' ? ch : ch) as MbtiPole,
    lean: ch === 'X' ? 0 : ch === left ? -0.62 : 0.62,
    clarity,
    userDisputed: disputed.includes(dim),
  });

  return {
    mode: 'quick',
    dims: {
      EI: mapDim('EI', letters[0], 'E', disputed.includes('EI') ? 'Slight' : 'Moderate'),
      SN: mapDim('SN', letters[1], 'S', disputed.includes('SN') ? 'Slight' : 'Clear'),
      TF: mapDim('TF', letters[2], 'T', disputed.includes('TF') ? 'Slight' : 'Moderate'),
      JP: mapDim('JP', letters[3], 'J', disputed.includes('JP') ? 'Slight' : 'Moderate'),
    },
    disputed,
    contextNotes,
    softLetters: letters,
  };
}

const STATEMENT_BY_ID = new Map(GUIDE_STANCE_BANK.map((s) => [s.statementId, s.statement]));

function buildStances(studentId: string, specs: StanceSpec[]): StudentStance[] {
  return specs.map((sp) => ({
    statementId: sp.id,
    statement: STATEMENT_BY_ID.get(sp.id) ?? sp.id,
    position: sp.position,
    reasoning: sp.reasoning,
    visibility: sp.visibility ?? 'quotable',
    // deterministic key stability
    ...(studentId ? {} : {}),
  }));
}

function buildInsights(studentId: string, specs: InsightSpec[]): StudentInsight[] {
  return specs.map((sp, i) => ({
    id: `${studentId}-ins-${i}`,
    theme: sp.theme,
    interpretation: sp.interpretation,
    quote: sp.quote,
    userConfirmed: sp.confirmed ?? i === 0,
    visibility: sp.visibility,
  }));
}

export const PERSONA_SUPPLEMENTS: Record<string, RichStudentSupplement> = {
  aarav: {
    disputed: [],
    contextNotes: [
      {
        questionId: 'q5-ei',
        prompt: 'Walking into a mixer knowing nobody…',
        note: 'Depends if there is a weird research demo happening in the corner I can ask questions about.',
      },
    ],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values intellectual humility and testing ideas openly without defending ego.',
        quote: 'Admitting I missed an assumption feels freeing rather than embarrassing.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Takes a solitary walk and organizes notes before talking things out.',
        quote: 'When midterms pile up I need thirty quiet minutes alone to untangle the stack before talking.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Prefers concise async notes and focused 1-on-1 depth over constant group threads.',
        quote: 'Give me one honest paragraph over coffee rather than forty notifications a day.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Separates challenging a premise cleanly from attacking someone personally.',
        quote: 'If a proof breaks I want you to poke holes right away, calmly.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Looking for an equal co-builder on civic accessibility software or ML clarity.',
        quote: 'I want to ship assistive tools students actually rely on, not slide-deck prototypes.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Respectful candor protects trust long-term, whereas silent politeness lets quiet resentment build.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Clear milestones stabilize long projects, but you have to pause and revise when evidence breaks the map.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'mixed',
        reasoning: 'I always show up when someone truly needs help, though healthy trust also respects honest personal boundaries.',
        visibility: 'matching_only',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Pushing back with curiosity shows you actually take the other mind seriously instead of nodding out of habit.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Working with human-centered thinkers forces me to see blind spots I completely miss in isolated math.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Flagged that mixers drain him fast unless anchored around one focused technical curiosity.',
      'Prefers 30 minutes of quiet space during overload before opening up warmly to a peer.',
      'Explicitly seeks teammates who challenge blind assumptions respectfully rather than nodding politely.',
    ],
  },

  meera: {
    disputed: ['JP'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Prioritizes courage to prototype imperfectly while staying grounded in real people.',
        quote: 'Clean pitch decks hide whether anyone’s daily life actually got easier.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Processes difficult stretches aloud with trusted friends before structuring next steps.',
        quote: 'Spinning silently gets me stuck; ten honest minutes talking stress through out loud with a friend unsticks me.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Communicates warmly through spontaneous brainstorming before refining with a calm co-builder.',
        quote: 'My best thinking happens through expressive voice memos and spontaneous brainstorming aloud.',
        visibility: 'matching_only',
      },
      {
        theme: 'Growth',
        interpretation: 'Wants to pair expressive energy with patient scope discipline on builds.',
        quote: 'I get ten excited ideas by noon and desperately appreciate someone steady who helps trim seven.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Co-designing a low-friction civic or student sustainability venture.',
        quote: 'Looking for someone analytical enough to anchor what I sketch.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Honesty matters deeply, yet delivery tone decides whether someone hears care or feels ambushed.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Living human design teaches more through playful detours, as long as someone keeps curious commitments real.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Standing by friends during tough weeks builds the exact belonging academic prestige never gives.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Spontaneous pushback from a different perspective always sparks stronger work when mutual respect stays visible.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Clarified she hates strict checklists yet thrives beside calm structured engineers who sharpen her ideas.',
      'Recharges through candid vocal debriefs rather than solo retreat.',
    ],
  },

  kabir: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Anchors trust in dependable follow-through over flashy talk.',
        quote: 'Showing up calmly when something breaks at 6pm says far more than clever slides.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Resets through hands-on tinkering and quiet mornings before talking calmly.',
        quote: 'Hands on physical tolerances calm me down faster than talking through panic.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Writes terse transparent updates and avoids drama or performative noise.',
        quote: 'Clear status notes keep every partnership relaxed and predictable.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Treats disagreements practically around what works safely on the bench.',
        quote: 'Test both builds gently and let the hardware decide without ego.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Balancing technical interview prep alongside building tactile everyday prototypes.',
        quote: 'Want regular library coding accountability plus weekend machine-shop experiments.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Direct practical candor saves teams weeks of silent drift when respect stays steady.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Shared trust depends on honoring real commitments and realistic deadlines.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Calm challenge keeps safety margins honest when everyone focuses on understanding the problem.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Real reliability proves itself over three quiet ordinary weeks, not one dramatic pitch.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Grounded builder balancing placement discipline with genuine curiosity in human ergonomics.',
      'Welcomes creative design thinkers as long as timelines remain honest.',
    ],
  },

  zoya: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Protects emotional honesty, nuanced listening, and intellectual seriousness without arrogance.',
        quote: 'Being understood slowly over tea beats three loud networking nights.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Reflects in journals to trace what hurts before talking softly with a steady listener.',
        quote: 'Writing half a page helps me separate tiredness from real hurt before speaking.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Thrives on thoughtful letters, unhurried tea walks, and real silence tolerance.',
        quote: 'You know you trust someone when an eight-second pause doesn’t feel awkward.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Working on letting imperfect drafts breathe before self-censoring.',
        quote: 'I polish sentences ten times before showing anyone; lightness helps me share earlier.',
        visibility: 'matching_only',
      },
      {
        theme: 'What I want from connections',
        interpretation: 'Seeking unhurried 1-on-1 conversations across philosophy, literature, and humane ethics.',
        quote: 'Two people who actually listen beneath surface defenses mean everything to me.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Careful honesty keeps friendship real, yet timing and kindness decide whether truth lands safely.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Consistency holds space for quiet depth, though rigid schedules miss sudden honest moments.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Care for someone’s dignity sometimes asks us to drop clean convenience.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Gentle steadiness earned week after week makes genuine emotional candor safe.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Appreciates unhurried emotional honesty and patient peer listening without hasty problem-solving.',
      'Balances deep reflective writing with lighter playful sounding boards.',
    ],
  },

  rohan: {
    disputed: ['TF'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Loves crisp intellectual sparring paired with real follow-through and curiosity.',
        quote: 'Sharp counterexamples make ideas better only if everyone stays genuinely curious.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Debriefs ambiguity aloud over fast coffee walks before writing a decisive memo.',
        quote: 'Bouncing messy hypotheses aloud clears brain fog faster than staring silently at tabs.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Views animated disagreement as proof people care enough to think rigorously.',
        quote: 'I get worried when a team agrees in five minutes; polite harmony kills early ventures.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Learning when to pause debate so reflective introverts can share half-baked gold.',
        quote: 'Wait — I flagged Thinking on the test yet realized caring deeply about teammate dignity drives how I argue.',
        visibility: 'matching_only',
        confirmed: true,
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Respectful candor clears fog fast; keeping quiet to stay liked wrecks strategy.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Rigid plans break on contact with students — listen to reality and pivot fast with clear principles.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Challenging assumptions directly shows real respect for someone’s intelligence and curiosity.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Pairing my fast exploratory pitch with calm operational execution keeps startups actually alive.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Flagged TF as Not quite — explained that sharp debate coexists with fierce loyalty to quieter builders.',
    ],
  },

  nadia: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Grounds engineering in intellectual humility and ethical clarity.',
        quote: 'Changing your mind when a clean counterexample lands is the whole joy of inquiry.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Steps away for quiet music or a long solitaire read before talking calmly.',
        quote: 'Quiet evening reading brings me back to steady ground before troubleshooting with peers.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Enjoys thoughtful unhurried 1-on-1 dialogues without surface noise.',
        quote: 'Slow thoughtful notes and dedicated whiteboard hours beat endless Slack banter.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Inspects shared definitions patiently to resolve technical disagreements cleanly.',
        quote: 'Most arguments dissolve once both people trace which premise they actually meant.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Respectful honesty protects trust long-term while quiet resentment erodes collaborations.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Structured milestones help steady deep work, yet evidence should revise plans cleanly.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Curiously pushing back on a premise respects someone’s thinking more than nodding along.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Diverse lenses expose epistemic blind spots you miss inside an echo chamber.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Draws philosophical precision directly into neural interpretability research.',
    ],
  },

  talia: {
    disputed: ['JP'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Puts lived human dignity above pure engineering elegance.',
        quote: 'Assistive tech fails whenever engineers never listen slowly to daily users.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Provides warm patient room for solitary partners when deadlines weigh heavy.',
        quote: 'I never rush quiet friends during hard weeks; just sitting nearby with tea helps.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Welcomes formal systems partners to round out open-ended field stories.',
        quote: 'I thrive on qualitative interviews and value engineers who help turn them into solid systems.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Communicates through thoughtful sketching paired with relaxed evening walks.',
        quote: 'Visual sketches clear misunderstandings ten times faster than dense paragraphs.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Being kind and respectful while speaking clearly keeps collaborations safe and real.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Field listening changes what you build — curiosity matters more than freezing Monday’s Gantt chart.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Human care in hard moments comes before strict optimization.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'disagree',
        reasoning: 'I respect curiosity, yet sharp debate without careful listening first makes quiet voices shut down.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Thoughtfully disagreed on open conflict framing because listening safety comes first — creating constructive contrast with Aarav & Kabir.',
    ],
  },

  siddharth: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Prioritizes verifiable precision and steady weekly commitment.',
        quote: 'Showing up Saturday afternoon ready to work builds trust faster than big promises.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Takes calm structured breaks and clears a whiteboard methodically.',
        quote: 'Writing clean invariants calms pressure when deadlines bunch up.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Prefers direct concise written notes plus focused paired study blocks.',
        quote: 'Zero chatter during problem sets — crisp check-ins before and after.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Consistent technical interview prep & applied distributed systems practice.',
        quote: 'Committed every Saturday afternoon to whiteboard derivations and coding depth.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Clear truth saves shared schedules and keeps mutual accountability clean.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Honoring weekly blocks lets collaborators protect rest without guilt.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Testing derivations calmly keeps everyone sharper.',
        visibility: 'matching_only',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Three consistent weeks together tell the whole story.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: ['Steady, predictable study & systems co-builder cleanly matched on weekend windows.'],
  },

  karan: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Evaluates worth through leaderboard wins, rapid speed, and dominating debate.',
        quote: 'Slow consensus just lets slower teams ship first — win the room early.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Pushes others aggressively for instant replies regardless of boundaries.',
        quote: 'Waiting till tomorrow morning while friends decompress wastes precious momentum.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Expects rapid midnight thread responses and public defense of stances.',
        quote: 'If my message isn’t answered quickly I’ll double-ping to keep pressure high.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Treats disagreement competitively to prove superiority rather than examine premises.',
        quote: 'Winning debates proves clarity — weak allies fold under fast heat.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Hitting leaderboard first matters — brutal bluntness filters out slow people quickly.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Enforce strict execution KPIs with zero drift.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'disagree',
        reasoning: 'Everyone protects their own rank first.',
        visibility: 'matching_only',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Domination clears out weak ideas fast.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Shares neural/puzzle keywords on paper with Aarav, yet diverges sharply in empathy, coping cadence, and win-first stances.',
    ],
  },

  ananya: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values slow craft rooted in everyday neighborhood dignity.',
        quote: 'A bench someone elderly trusts beats an award-winning sculpture nobody sits on.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Walks quiet city blocks and listens calmly to stressed collaborators.',
        quote: 'Giving people unhurried quiet room lets creative courage return.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Loves structured co-founders who complement expressive architectural sketching.',
        quote: 'My models come alive when a systems planner challenges the structural math kindly.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Prefers warm visual walkthroughs paired with unhurried afternoon coffees.',
        quote: 'Show me two cardboard mockups on a café table and we’ll figure out everything.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Honesty paired with patience preserves dignity while making work stronger.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Good fabrication timelines keep community trust sacred even when creative energy spikes.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Care for community friends comes first.',
        visibility: 'matching_only',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Opposite instincts turn rough ideas into grounded real-world craft.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: ['Bridges community warmth with respect for structural rigor — natural complementary match for Meera.'],
  },

  lucas: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Treasures curious experimentation, sound-art listening, and mutual kindness.',
        quote: 'Every rough sound experiment starts clumsy before finding its honest voice.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Walks lively blocks capturing field recordings and talking openly with peers.',
        quote: 'Walking outside with a field mic shakes off tunnel stress right away.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'High-warmth brainstorming paired with late-night acoustic sharing.',
        quote: 'Send me a 30-second rough voice memo whenever an idea hits.',
        visibility: 'matching_only',
      },
      {
        theme: 'Goals',
        interpretation: 'Co-producing sensory neighborhood installations and student creative ventures.',
        quote: 'Exploring public space stories through gentle acoustic design.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Delivery tone decides whether critique fuels courage or shuts down creative risk.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Artistic detours lead to the real discovery when teams leave breathing room.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Standing by collaborators matters more than isolated ego milestones.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Curious contrasting partners stretch how you listen.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Shares expressive social-creative momentum and urban craft curiosity with Meera.'],
  },

  vikram: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Demonstrates care through showing up reliably on real hardware builds.',
        quote: 'Clean brackets bolted cleanly before test runs speak louder than jargon.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Works calmly through physical bench tests and quiet evening runs.',
        quote: 'Quiet solo wrenching steadies my head when controls loop keeps oscillating.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Direct, dry humor and concise status checks without clutter.',
        quote: 'Tell me what failed and what pin drifted; zero blame, zero fluff.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Practical placement robotics prep + dependable afternoon bench sessions.',
        quote: 'Focused on crisp embedded bring-up alongside steady mechanical teammates.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Clean factual truth saves broken hardware and protects lab safety.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Respecting build milestones keeps lab nights sane.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Testing opposite hypotheses objectively respects both engineers.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Reliability on shared mornings earns real friendship.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Strong practical alignment and shared machining discipline with Kabir.'],
  },

  tariq: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values dependable engineering honesty and quiet focused work.',
        quote: 'Honest bench logs avoid repeating the exact 2am soldering mistake next sprint.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Debugs methodically solo before checking in calmly.',
        quote: 'Give me an hour quietly on an oscilloscope and pressure clears cleanly.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Concise practical updates focused on shared deliverables.',
        quote: 'Direct pragmatic updates keep partnerships light and zero-drama.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Hardware interview prep and reliable sensor prototypes.',
        quote: 'Sharpening embedded firmware fundamentals alongside methodical peers.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Direct clarity keeps practical teams grounded and fast.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Following agreed checklists keeps deadlines painless.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Challenging design flaws calmly keeps hardware reliable.',
        visibility: 'matching_only',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Steady weekly dependability builds quiet trust.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: ['Shares focused electrical/hardware craft and quiet troubleshooting style with Kabir.'],
  },

  elena: {
    disputed: ['TF'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values emotional candor, literary attention, and zero status posturing.',
        quote: 'Good conversations feel like slowly opening an honest novel without keeping score.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Traces messy feelings into notebooks privately before unhurried dialogue.',
        quote: 'Putting rough sentences on paper calms hurt down enough to talk gently.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Long thoughtful letters and one-on-one evening walks.',
        quote: 'Silence in a friendship feels like genuine home to me.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Addresses friction softly in writing prioritizing care and clarity.',
        quote: 'Understanding why someone felt sting matters way more than scoring points.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Sincere candor matters deeply, yet patient kindness keeps truth gentle enough to hear.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Routines protect creative space, yet quiet curiosity deserves open detours.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Being present for someone you care about stays sacred past ambition.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Slow, attentive reliability makes deep honesty safe.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Deep shared-ground alignment with Zoya on quiet letters, ethics, and gentle honesty.'],
  },

  meiling: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Honors quiet reliability, confidentiality, and listening without hastily fixing.',
        quote: 'Nine times out of ten people don’t want quick advice; they want someone grounded beside them.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Steadies gently over warm tea, quiet walks, and calm co-regulation.',
        quote: 'Making herbal tea quietly signals everything will slow down to human speed.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Consistent unhurried check-ins right on agreed evenings.',
        quote: 'Showing up gently week after week matters more than grand promises.',
        visibility: 'matching_only',
      },
      {
        theme: 'Goals',
        interpretation: 'Grounded Sunday reading blocks on trauma-informed peer care.',
        quote: 'Sharing steady ethics reading and serene campus friendships.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Gentle restorative candor heals tension cleanly when care stays unmistakable.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'disagree',
        reasoning: 'Listening safely first builds far deeper respect than sudden debate heat.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Supporting friends patiently matters above solitary wins.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Grounded structure balances intense introspective thinkers beautifully.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Brings soothing boundary-setting and calm dependability that balances Zoya warmly.'],
  },

  priya: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Fuses humane bioethics with steady compassionate advocacy.',
        quote: 'Care systems have to protect tired humans reliably on ordinary Tuesdays.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Uses evening walks and honest calm debriefs with peers.',
        quote: 'Ten quiet minutes outdoors resets clinical anxiety cleanly.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Consistent warm check-ins anchored in Sunday/weekday reading sessions.',
        quote: 'Sharing clear outlines keeps collaborative writing restorative rather than draining.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Sunday narrative health & ethics dialogue groups.',
        quote: 'Building an interdisciplinary bioethics reading space this term.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Clear truth matters deeply while holding safety and compassion intact.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Reliable schedules keep peer support groups dependable for busy students.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Care and solidarity beat detached status pursuits.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Quiet consistency proves integrity week after week.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Strong practical + schedule readiness with Zoya around Sunday humanities ethics circles.'],
  },

  marcus: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Matches grounded operational realism with openness to sharp debate.',
        quote: 'Clever startup decks fold quickly unless unit economics work calmly on rainy Tuesdays.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Steadies systematically over supply models and concise evening check-ins.',
        quote: 'Breaking chaos onto one ledger turns overwhelm into calm next steps.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Clear structured sparring partners who keep promises cleanly.',
        quote: 'Push back hard on assumptions, then align crisply on who builds Tuesday’s piece.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Practical venture co-building pairing vision with rigorous operations.',
        quote: 'Looking for energetic co-creators who welcome calm operational skepticism.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Clearing blind spots sharply avoids embarrassing collapse later.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Plans turn wild ideas into real shipped operations when tested carefully.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Respectful debate strengthens strategy without hurting loyalty.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Fast divergent thinkers energize steady builders like me tremendously.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['High-trust shared ground + operational anchor for Rohan’s fast economic debates.'],
  },

  omar: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Balances sharp policy curiosity with genuine empathy for diverse voices.',
        quote: 'Debate counts most when it actually widens whose dignity gets protected.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Talks strategy constructively while giving quiet teammates space.',
        quote: 'Good partners know when to brainstorm loud vs let folks synthesize calmly.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Engaged active listening paired with crisp civic critiques.',
        quote: 'Tell me what human outcome changed behind the GDP charts.',
        visibility: 'matching_only',
      },
      {
        theme: 'Goals',
        interpretation: 'Civic policy ventures uniting quantitative debate with neighborhood ethics.',
        quote: 'Bridging quantitative housing reform with community organizing.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Honesty sharpens shared clarity whenever respect holds.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Structured execution protects civic trust while allowing room for curious pivots.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Respectful sparring clarifies ethics and policy blind spots.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Standing behind trusted friends matters past pure career gains.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Complements Rohan with community-first ethical grounding behind crisp debate.'],
  },
};

function makeFallbackSupplement(student: StudentProfile): RichStudentSupplement {
  return {
    insights: [
      {
        theme: 'Values',
        interpretation: student.values[0] || 'Values honest attention and mutual respect.',
        quote: student.values[0] || student.lifeStory,
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Personal rhythm under academic strain.',
        quote: student.copingStyle || 'Manages pressure calmly in steady personal routines.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Preferred rhythm for substantive check-ins.',
        quote: student.communicationStyle || 'Direct unhurried exchanges over noisy threads.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Approach to handling friction or differing views.',
        quote: student.conflictStyle || 'Focuses on clarity and mutual respect during disagreements.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: student.goals[0] || 'Growing through focused campus collaboration.',
        quote: student.goals[0] || student.lifeStory,
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: /debate|direct/i.test(student.conflictStyle) ? 'agree' : 'mixed',
        reasoning:
          'Honesty sustains real understanding as long as curiosity and respect anchor how truth lands.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: student.mbti[3] === 'J' ? 'agree' : 'mixed',
        reasoning:
          'Clear commitments respect everyone’s week while thoughtful flexibility leaves space for better ideas.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: /soft|gentle|listen/i.test(student.conflictStyle) ? 'mixed' : 'agree',
        reasoning:
          'Disagreement deepens trust when both people stay curious rather than turning defensive.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning:
          'Different instincts across planning or expression balance blind spots cleanly.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [student.lifeStory],
  };
}

export function hydrateStudentWithAssessmentDepth(student: StudentProfile): StudentProfile {
  // Keep Sam authentically sparse as baseline low-evidence demonstration persona!
  if (student.id === 'sam') {
    return {
      ...student,
      mbtiProfile: makeMbtiProfile(student.mbti, [], []),
      insights: [],
      stances: [],
      depth: 0,
      guideHighlights: ['Sam has only completed the 4 rough-sketch axes so far — ready for the Guide!'],
    };
  }

  const sup = PERSONA_SUPPLEMENTS[student.id] ?? makeFallbackSupplement(student);
  const insights = buildInsights(student.id, sup.insights);
  const stances = buildStances(student.id, sup.stances);

  return {
    ...student,
    mbtiProfile: makeMbtiProfile(student.mbti, sup.disputed ?? [], sup.contextNotes ?? []),
    insights,
    stances,
    depth: insights.length + stances.length + 2,
    guideHighlights: sup.guideHighlights,
  };
}
