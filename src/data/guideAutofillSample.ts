import type { GuideTopicId } from '../engine/guideFallback';
import type {
  InsightTheme,
  StancePosition,
  StudentInsight,
  StudentStance,
} from '../types/horizon';

export interface AutofillTurnStep {
  id: string;
  topic: GuideTopicId;
  theme: InsightTheme;
  guidePrompt?: string;
  userReply: string;
  guideReflection: string;
  insight: Omit<StudentInsight, 'id'>;
  stance?: Omit<StudentStance, 'visibility'>;
}

export const GUIDE_AUTOFILL_SEQUENCE: AutofillTurnStep[] = [
  {
    id: 'auto-values',
    topic: 'values',
    theme: 'Values',
    userReply:
      'Candor mixed with steadiness matters most right now. Last month I told a project teammate his architecture slide was confusing instead of letting us present a half-baked deck, even though the conversation felt awkward for twenty minutes.',
    guideReflection:
      'Choosing candid kindness over comfortable smoothing stands out clearly there. Think of a recent week when coursework, plans, or life piled up hard — what did you actually do during the worst day of it?',
    insight: {
      theme: 'Values',
      interpretation: 'Prioritizes candid, respectful honesty over avoiding short-term awkwardness',
      quote:
        'told a project teammate his architecture slide was confusing instead of letting us present a half-baked deck',
      userConfirmed: false,
      visibility: 'matching_only',
    },
  },
  {
    id: 'auto-stress',
    topic: 'difficult_moment',
    theme: 'Under stress',
    userReply:
      'During finals crunch I muted every group chat at 9pm, walked two miles alone with ambient music until my breathing slowed down, and made a three-line list for the next morning before replying to anyone.',
    guideReflection:
      'Taking deliberate solo quiet first lets you reset instead of firing off reactive messages. Before the next story, where do you land on this stance?',
    insight: {
      theme: 'Under stress',
      interpretation: 'Steps away for solitary physical decompression before re-engaging socially',
      quote:
        'walked two miles alone with ambient music until my breathing slowed down, and made a three-line list for the next morning',
      userConfirmed: false,
      visibility: 'matching_only',
    },
    stance: {
      statementId: 'st-honesty',
      statement: 'Honesty matters more than keeping the peace.',
      position: 'agree',
      reasoning:
        'Quiet resentment wears friendships down slower but deeper than an uncomfortable honest ten-minute talk — as long as your tone stays fair.',
    },
  },
  {
    id: 'auto-support',
    topic: 'support_rhythm',
    theme: 'Communication',
    guidePrompt:
      'When something goes sideways for you, how do you want a close friend or collaborator to talk with you in the first hour?',
    userReply:
      'Sit with the weight for ten minutes without rushing straight into silver linings or a rescue checklist — just ask whether I want to vent or brainstorm first.',
    guideReflection:
      'Asking "vent or brainstorm" before problem-solving respects your agency right away. Tell me about a real disagreement you had with a friend or teammate this past year — what happened, and how did things leave off?',
    insight: {
      theme: 'Communication',
      interpretation: 'Prefers calm listening and mode-checking ("vent or brainstorm") before advice',
      quote:
        'without rushing straight into silver linings or a rescue checklist — just ask whether I want to vent or brainstorm first',
      userConfirmed: false,
      visibility: 'matching_only',
    },
  },
  {
    id: 'auto-disagreement',
    topic: 'disagreement',
    theme: 'Disagreement',
    userReply:
      'My studio partner wanted to ship a flashy animation that broke keyboard focus, and I kept pushing back in review. We stayed tense for a night, then grabbed coffee next morning, sketched both versions on paper, and picked the accessible hybrid.',
    guideReflection:
      'Holding firm on craft principles while returning to repair the relationship over paper sketches says a lot. Notice the people around you right now: what kind of person helps you grow versus leaves you drained?',
    insight: {
      theme: 'Disagreement',
      interpretation: 'Argues firmly on substance, then initiates calm next-day repair and co-design',
      quote:
        'grabbed coffee next morning, sketched both versions on paper, and picked the accessible hybrid',
      userConfirmed: false,
      visibility: 'matching_only',
    },
    stance: {
      statementId: 'st-plans',
      statement: 'Plans are for following.',
      position: 'mixed',
      reasoning:
        'Plans protect shared reliability so nobody gets stranded, though clinging to a stale plan when new evidence shows up misses the whole point.',
    },
  },
  {
    id: 'auto-growth',
    topic: 'growth_drain',
    theme: 'Growth',
    userReply:
      'People who think out loud without scoring points energize me fast — especially friends who bring completely different metaphors from literature or systems biology. Constant resume-comparison drains me in thirty minutes.',
    guideReflection:
      'Cross-disciplinary curiosity fuels you, while status posturing empties the tank quickly. Let’s check one more quick stance before looking at what kind of connection you want.',
    insight: {
      theme: 'Growth',
      interpretation: 'Energized by cross-disciplinary curiosity; drained by status comparison',
      quote:
        'friends who bring completely different metaphors from literature or systems biology. Constant resume-comparison drains me',
      userConfirmed: false,
      visibility: 'matching_only',
    },
    stance: {
      statementId: 'st-disagree',
      statement: 'Disagreeing openly is a sign of respect.',
      position: 'agree',
      reasoning:
        'Pretending to agree tells someone you do not trust them enough to handle your real perspective.',
    },
  },
  {
    id: 'auto-connection',
    topic: 'connection_intent',
    theme: 'What I want from connections',
    guidePrompt:
      'If HORIZON introduced you to someone right for you this term, what would a good Tuesday with them look like?',
    userReply:
      'Two silent hours working beside each other at the architecture library, followed by an unhurried walk back arguing kindly about why a paper or film worked.',
    guideReflection:
      'Parallel deep focus turning into an unhurried walk captures a clear rhythm. What tangible goal or question are you quietly working toward this semester?',
    insight: {
      theme: 'What I want from connections',
      interpretation: 'Seeks steady co-working presence paired with thoughtful post-work dialogue',
      quote:
        'Two silent hours working beside each other at the architecture library, followed by an unhurried walk back',
      userConfirmed: false,
      visibility: 'matching_only',
    },
  },
  {
    id: 'auto-goal',
    topic: 'semester_goal',
    theme: 'Goals',
    userReply:
      'Building a small local-first campus study-accessibility helper before spring exams — I want a co-builder who thinks deeply about how stressed students actually read interfaces at 1am.',
    guideReflection:
      'Everything here forms a grounded, textured picture across all 7 themes — ready whenever you want to review and choose what can ever be quoted.',
    insight: {
      theme: 'Goals',
      interpretation: 'Shipping a student-centered accessibility tool this semester with a thoughtful co-builder',
      quote:
        'Building a small local-first campus study-accessibility helper before spring exams',
      userConfirmed: true,
      visibility: 'matching_only',
    },
    stance: {
      statementId: 'st-difference',
      statement:
        'You grow deeper with someone who thinks differently from you than a kindred twin.',
      position: 'mixed',
      reasoning:
        'Shared baseline values keep trust steady, while differing habits and blind spots actually make each conversation widen how I think.',
    },
  },
];

export const STANCE_BADGE_META: Record<
  StancePosition,
  { label: string; badgeClass: string }
> = {
  agree: {
    label: 'Agree',
    badgeClass: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.14)] text-[#6BE5D7]',
  },
  mixed: {
    label: 'Mixed',
    badgeClass: 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.14)] text-[#EAB47A]',
  },
  disagree: {
    label: 'Disagree',
    badgeClass: 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.14)] text-[#FFAD87]',
  },
};
