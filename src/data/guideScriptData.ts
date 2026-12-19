import type { InsightTheme, MbtiAssessmentProfile } from '../types/horizon';

export type GuideTopicId =
  | 'values'
  | 'difficult_moment'
  | 'support_rhythm'
  | 'disagreement'
  | 'growth_drain'
  | 'connection_intent'
  | 'semester_goal';

export interface GuidePromptNode {
  id: string;
  topic: GuideTopicId;
  theme: InsightTheme;
  openingPrompt: string;
  deepeningPrompt: string;
}

export const GUIDE_TOPIC_FLOW: GuidePromptNode[] = [
  {
    id: 'topic-values',
    topic: 'values',
    theme: 'Values',
    openingPrompt:
      'Forget the questionnaire for a moment — what feels genuinely important to you in how you live this semester, and what shaped that for you?',
    deepeningPrompt:
      'Tell me about a concrete time when protecting that value actually cost you comfort or convenience.',
  },
  {
    id: 'topic-difficult',
    topic: 'difficult_moment',
    theme: 'Under stress',
    openingPrompt:
      'Think of a recent week when coursework, plans, or life piled up hard. Walk me through what you actually did during the worst day of it.',
    deepeningPrompt:
      'When you’re inside a stretch like that, what’s the first small sign that tells you you’re hitting overload?',
  },
  {
    id: 'topic-support',
    topic: 'support_rhythm',
    theme: 'Communication',
    openingPrompt:
      'When something goes sideways for you, how do you want a close friend or collaborator to talk with you in the first hour?',
    deepeningPrompt:
      'Has someone ever tried to support you in a well-meaning way that accidentally landed wrong? What did you wish they’d done instead?',
  },
  {
    id: 'topic-disagreement',
    topic: 'disagreement',
    theme: 'Disagreement',
    openingPrompt:
      'Tell me about a real disagreement you had with a friend or teammate this past year — what happened, and how did things leave off?',
    deepeningPrompt:
      'Looking back at that disagreement, was there something small the other person did that kept respect intact — or broke it?',
  },
  {
    id: 'topic-growth',
    topic: 'growth_drain',
    theme: 'Growth',
    openingPrompt:
      'Notice the people around you right now: what kind of person quietly sharpens you or helps you grow, versus what kind leaves you drained after an hour?',
    deepeningPrompt:
      'Can you think of one specific conversation recently where you walked away feeling unexpectedly energized?',
  },
  {
    id: 'topic-connection',
    topic: 'connection_intent',
    theme: 'What I want from connections',
    openingPrompt:
      'If HORIZON introduced you to someone right for you this term — whether a friend, study partner, project collaborator, or deep-talk peer — what would a good Tuesday with them look like?',
    deepeningPrompt:
      'Is there a kind of dynamic you’re deliberately looking for right now because your current circle doesn’t have enough of it?',
  },
  {
    id: 'topic-goal',
    topic: 'semester_goal',
    theme: 'Goals',
    openingPrompt:
      'What’s one tangible goal or question you’re quietly working toward this semester, and why does it stay with you?',
    deepeningPrompt:
      'Where do you usually stall or hesitate on goals like that, and what kind of teammate balances that edge?',
  },
];

export interface GuideStancePrompt {
  statementId: string;
  statement: string;
}

export const GUIDE_STANCE_BANK: GuideStancePrompt[] = [
  {
    statementId: 'st-honesty',
    statement: 'Honesty matters more than keeping the peace.',
  },
  {
    statementId: 'st-plans',
    statement: 'Plans are for following.',
  },
  {
    statementId: 'st-friends',
    statement: 'You should help friends even when it hurts your own goals.',
  },
  {
    statementId: 'st-disagree',
    statement: 'Disagreeing openly is a sign of respect.',
  },
  {
    statementId: 'st-trust-pace',
    statement: 'Trust is something built slowly over actions, not one long intense midnight talk.',
  },
  {
    statementId: 'st-difference',
    statement: 'You grow deeper with someone who thinks differently from you than a kindred twin.',
  },
];

const CRISIS_PATTERNS: RegExp[] = [
  /\bkill myself\b/i,
  /\bend my life\b/i,
  /\bsuicid(?:e|al)\b/i,
  /\bself[- ]?harm\b/i,
  /\bhurt myself\b/i,
  /\bwant to die\b/i,
  /\bdon'?t want to live\b/i,
  /\bnot worth living\b/i,
  /\bending everything tonight\b/i,
];

export function detectCrisisSignal(text: string): boolean {
  const cleaned = text.trim();
  if (!cleaned) return false;
  return CRISIS_PATTERNS.some((rx) => rx.test(cleaned));
}

export const CRISIS_SUPPORT_REPLY =
  "I’m going to pause our questions right here — you matter more than any matching profile. Please consider reaching out right now to someone you trust on campus, campus health/counseling services, or free confidential crisis support (call or text 988 in the US/Canada, text HOME to 741741, or contact your local emergency services). Take care of yourself first; none of this has been stored as profile data.";

export function pickOpeningGuidePrompt(mbtiResult: MbtiAssessmentProfile | null): {
  prompt: string;
  topic: GuideTopicId;
} {
  const firstNote = mbtiResult?.contextNotes?.[0];
  if (firstNote) {
    return {
      topic: 'values',
      prompt: `Earlier you wrote "${firstNote.note}" when saying it depends. Let’s start past checklists: what actually matters most to you right now in how you show up with people?`,
    };
  }
  return {
    topic: 'values',
    prompt: GUIDE_TOPIC_FLOW[0].openingPrompt,
  };
}
