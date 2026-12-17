import type {
  InsightTheme,
  MbtiAssessmentProfile,
  MbtiDimension,
  StudentInsight,
} from './types';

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

function buildVerbatimQuote(rawText: string): string {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= 180) return cleaned;
  // Prefer cleanly trimming at sentence boundary within limit
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  let acc = '';
  for (const s of sentences) {
    if ((acc + ' ' + s).trim().length <= 180) {
      acc = (acc + ' ' + s).trim();
    } else break;
  }
  return acc || cleaned.slice(0, 177).trimEnd() + '…';
}

function buildNeutralReflection(topic: GuideTopicId, userText: string): string {
  const lower = userText.toLowerCase();

  if (topic === 'values') {
    if (/(honest|candor|truth|direct|real)/i.test(lower)) {
      return 'It sounds like real honesty carries more weight for you than smoothing things over.';
    }
    if (/(calm|quiet|kind|care|gentle|steady|respect)/i.test(lower)) {
      return 'You seem to protect steadiness and quiet care in how people treat each other.';
    }
    if (/(curios|learn|build|craft|make|create|rigor)/i.test(lower)) {
      return 'What stands out there is wanting to take your craft seriously without performative noise.';
    }
    return 'Thank you for grounding that in what actually matters to you.';
  }

  if (topic === 'difficult_moment') {
    if (/(alone|walk|space|quiet|withdraw|music|journal|by myself)/i.test(lower)) {
      return 'When weight builds up, taking quiet room first helps you sort the noise out.';
    }
    if (/(talk|call|friend|vent|aloud|roommate|someone)/i.test(lower)) {
      return 'Talking it through aloud with someone steady seems to unlock perspective when stress peaks.';
    }
    return 'Notice how concretely you handled that pressure rather than spiraling around it.';
  }

  if (topic === 'support_rhythm') {
    if (/(fix|advice|solve|lecture|rush)/i.test(lower)) {
      return 'Sounds like jumping straight into unsolicited fixes lands poorly before you feel heard.';
    }
    if (/(listen|space|check|tea|quiet|sit)/i.test(lower)) {
      return 'An unhurried, attentive presence matters more to you than fast pep talks.';
    }
    return 'That makes your preferred cadence when things get hard really clear.';
  }

  if (topic === 'disagreement') {
    if (/(repair|apolog|listened|talked|understood|calm)/i.test(lower)) {
      return 'Protecting the relationship while keeping honesty intact seems central in how you handle friction.';
    }
    if (/(avoid|quiet|stepped back|pull back|ignored)/i.test(lower)) {
      return 'Stepping back came naturally there, even if unresolved threads linger underneath.';
    }
    if (/(logic|point|direct|debate|argued|reason)/i.test(lower)) {
      return 'Direct exchange around the actual reasoning feels cleaner to you than polite fog.';
    }
    return 'Real disagreements show far more than polite mornings ever do.';
  }

  if (topic === 'growth_drain') {
    if (/(curious|question|depth|challenge|listen|push)/i.test(lower)) {
      return 'People who stay genuinely curious without posturing seem to bring out your sharper thinking.';
    }
    if (/(ego|perform|status|gossip|loud|drain|shallow)/i.test(lower)) {
      return 'Status games or constant surface noise noticeably cost you energy.';
    }
    return 'That contrast between what sharpens you and what wears you out is really clear.';
  }

  if (topic === 'connection_intent') {
    if (/(project|build|create|code|design|prototype)/i.test(lower)) {
      return 'A shared build rhythm with genuine mutual curiosity fits what you’re looking for right now.';
    }
    if (/(study|library|focus|accountab|read)/i.test(lower)) {
      return 'Steady, low-friction company for deep work stands out in how you picture a good match.';
    }
    return 'You’re picturing something grounded and unforced rather than constant social churn.';
  }

  return 'Putting that concrete intention into plain words helps anchor the whole picture.';
}

function buildNeutralInterpretation(topic: GuideTopicId, userText: string): string {
  const lower = userText.toLowerCase();

  switch (topic) {
    case 'values':
      if (/(honest|candor|truth|direct)/i.test(lower)) {
        return 'Prioritizes candid honesty over comfortable surface agreement';
      }
      if (/(dignity|care|respect|kind|people)/i.test(lower)) {
        return 'Anchors choices around everyday care and mutual respect';
      }
      return 'Values intentionality and substance over shallow appearances';

    case 'difficult_moment':
      if (/(alone|walk|space|quiet|journal|solitude|myself)/i.test(lower)) {
        return 'Needs quiet personal space first to steady under heavy stress';
      }
      if (/(talk|friend|call|vent|someone|aloud)/i.test(lower)) {
        return 'Processes stress best by talking things through aloud with trusted people';
      }
      return 'Handles pressure by breaking things down steadily rather than rushing';

    case 'support_rhythm':
      if (/(fix|solution|solve)/i.test(lower) && /(listen|first|hear|before)/i.test(lower)) {
        return 'Prefers feeling heard calmly before moving into problem-solving mode';
      }
      if (/(direct|honest|clear|straight)/i.test(lower)) {
        return 'Appreciates clear, grounded honesty without sugarcoating';
      }
      return 'Feels supported by calm presence rather than pressured pep talks';

    case 'disagreement':
      if (/(listen|repair|understand|both|respect)/i.test(lower)) {
        return 'Aims for mutual understanding and repair during friction';
      }
      if (/(direct|debate|challenge|logic)/i.test(lower)) {
        return 'Respects direct, idea-focused disagreement over quiet avoidance';
      }
      return 'Takes care with tone when navigating real differences';

    case 'growth_drain':
      if (/(status|ego|perform|shallow|noise)/i.test(lower)) {
        return 'Drained by performative status games; energized by sincere curiosity';
      }
      return 'Grows best around people who question thoughtfully without judgment';

    case 'connection_intent':
      if (/(build|project|collaborat)/i.test(lower)) {
        return 'Hoping for a dedicated collaborator on concrete, meaningful work';
      }
      if (/(study|focus|library|problem)/i.test(lower)) {
        return 'Seeking steady company for shared study and quiet focus';
      }
      return 'Looking for unhurried, substantive 1-on-1 connection on campus';

    case 'semester_goal':
      if (/(finish|ship|publish|build|launch|portfolio|thesis)/i.test(lower)) {
        return 'Actively working toward shipping tangible work this semester';
      }
      return 'Steered by an intrinsically meaningful personal goal this term';
  }
}

export function extractInsightFromTurn(
  topic: GuideTopicId,
  userText: string,
  opts?: { userConfirmed?: boolean; customInterpretation?: string; themeOverride?: InsightTheme }
): StudentInsight | null {
  const quote = buildVerbatimQuote(userText);
  if (quote.length < 8) return null;

  const node = GUIDE_TOPIC_FLOW.find((n) => n.topic === topic);
  const theme = opts?.themeOverride ?? node?.theme ?? 'Values';
  const interpretation = opts?.customInterpretation ?? buildNeutralInterpretation(topic, userText);

  return {
    id: `ins-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    theme,
    interpretation,
    quote,
    userConfirmed: Boolean(opts?.userConfirmed),
    visibility: 'matching_only',
  };
}

export function detectMbtiMismatch(
  userText: string,
  mbtiResult: MbtiAssessmentProfile | null,
  alreadyCrossChecked: MbtiDimension[]
): { dimension: MbtiDimension; testPole: string; question: string; storySignal: string } | null {
  if (!mbtiResult) return null;
  const lower = userText.toLowerCase();

  // Check explicit user-disputed dimension first cleanly if not yet probed
  const firstDisputed = mbtiResult.disputed.find((d) => !alreadyCrossChecked.includes(d));
  if (firstDisputed) {
    const dimMap: Record<MbtiDimension, { name: string; q: string }> = {
      EI: {
        name: 'where energy comes from',
        q: 'You flagged the Extraversion/Introversion bar earlier as "not quite right." What does a week feel like when social time actually fits you well vs drains you?',
      },
      SN: {
        name: 'concrete details vs big-picture patterns',
        q: 'You marked the Sensing/Intuition bar as "not quite right." When tackling something new, do you naturally reach for concrete facts first or abstract possibilities — or does it flip?',
      },
      TF: {
        name: 'criteria vs human impact in tough calls',
        q: 'You flagged the Thinking/Feeling bar as not quite right. When making a tough call that affects a friend, what actually pulls hardest at you in the moment?',
      },
      JP: {
        name: 'structure vs keeping options open',
        q: 'You flagged the Planning/Flexibility bar as not quite right. What actually happens with deadlines or weekends when nobody else is watching?',
      },
    };
    return {
      dimension: firstDisputed,
      testPole: mbtiResult.dims[firstDisputed].pole,
      storySignal: 'Flagged in Act 1',
      question: dimMap[firstDisputed].q,
    };
  }

  // Otherwise watch for text diverging sharply from Act 1 calculated pole
  if (!alreadyCrossChecked.includes('JP')) {
    if (
      mbtiResult.dims.JP.pole === 'J' &&
      /\b(wing it|last minute|improv|spontaneous|procrastinat|messy|no plan)\b/i.test(lower)
    ) {
      return {
        dimension: 'JP',
        testPole: 'J',
        storySignal: 'spontaneous phrasing',
        question:
          'On the sketch you leaned toward planning ahead, yet that story sounds pretty spontaneous. Which feels more like you day to day?',
      };
    }
    if (
      mbtiResult.dims.JP.pole === 'P' &&
      /\b(calendar|checklist|schedule|blocked time|two weeks early|strict routine)\b/i.test(lower)
    ) {
      return {
        dimension: 'JP',
        testPole: 'P',
        storySignal: 'structured planning phrasing',
        question:
          'On the sketch you leaned flexible and open-ended, yet here you sound pretty structured with plans. Which actually fits how you run your week?',
      };
    }
  }

  if (!alreadyCrossChecked.includes('EI')) {
    if (
      mbtiResult.dims.EI.pole === 'I' &&
      /\b(crowded room|energized by talking|call five friends|think aloud with people)\b/i.test(lower)
    ) {
      return {
        dimension: 'EI',
        testPole: 'I',
        storySignal: 'social energizing phrasing',
        question:
          'Your quick sketch leaned inward and solitary, though talking in groups sounds pretty energizing in what you shared. Which feels truer day to day?',
      };
    }
    if (
      mbtiResult.dims.EI.pole === 'E' &&
      /\b(drained by people|lock myself|hide away|need hours alone|exhausted by groups)\b/i.test(lower)
    ) {
      return {
        dimension: 'EI',
        testPole: 'E',
        storySignal: 'solitude recovery phrasing',
        question:
          'On the sketch you leaned outward/social, yet needing real solitude comes through strongly here. Which feels more honest for a busy week?',
      };
    }
  }

  return null;
}

export interface StepGuideInput {
  userText: string;
  actionChip?: 'skip' | 'rather_not_say' | 'switch_topic';
  currentTopic: GuideTopicId;
  coveredTopics: string[];
  usedDeepFollowUpTopics: string[];
  exchangeCount: number;
  mbtiResult: MbtiAssessmentProfile | null;
  crossCheckedDims: MbtiDimension[];
  resolvingCrossCheckDim: MbtiDimension | null;
  emittedStanceIds?: string[];
}

export interface StepGuideOutput {
  guideReply: string;
  reflectionOnly?: string;
  nextTopic: GuideTopicId;
  markTopicCovered?: GuideTopicId;
  markDeepUsed?: GuideTopicId;
  extractedInsight: StudentInsight | null;
  emitStanceCard?: GuideStancePrompt | null;
  crossCheckTriggeredDim?: MbtiDimension | null;
  resolvedCrossCheckDim?: MbtiDimension | null;
  crisisTriggered: boolean;
}

function pickNextUncoveredTopic(
  current: GuideTopicId,
  covered: string[],
  avoidSame = false
): GuideTopicId {
  const uncovered = GUIDE_TOPIC_FLOW.filter(
    (node) => !covered.includes(node.topic) && (!avoidSame || node.topic !== current)
  );
  if (uncovered.length > 0) return uncovered[0].topic;
  // All topics covered once: rotate smoothly through nodes excluding immediate repeat
  const idx = GUIDE_TOPIC_FLOW.findIndex((n) => n.topic === current);
  return GUIDE_TOPIC_FLOW[(idx + 1) % GUIDE_TOPIC_FLOW.length].topic;
}

export function pickNextStanceForTurn(
  exchangeCount: number,
  emittedStanceIds: string[],
  crossCheckActive: boolean
): GuideStancePrompt | null {
  if (crossCheckActive) return null;
  if (emittedStanceIds.length >= GUIDE_STANCE_BANK.length) return null;
  // Interleave cleanly starting after turn 0/1 and every substantive turn until ~5 stances surface
  const remaining = GUIDE_STANCE_BANK.filter((s) => !emittedStanceIds.includes(s.statementId));
  if (remaining.length === 0) return null;
  if (exchangeCount >= emittedStanceIds.length && emittedStanceIds.length < 5) {
    return remaining[0];
  }
  return null;
}

export function stanceAcknowledgmentReply(
  position: 'agree' | 'disagree' | 'mixed',
  reasoning: string,
  nextTopic: GuideTopicId
): string {
  const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic) ?? GUIDE_TOPIC_FLOW[0];
  const lower = reasoning.toLowerCase();
  const nuanceNote =
    position === 'mixed'
      ? 'Notice you refused a flat yes or no — the condition behind your answer tells us much more.'
      : /(unless|depend|context|balance|but|though)/i.test(lower)
        ? 'Your reasoning adds real texture past a simple vote.'
        : 'Holding why you feel that way makes disagreements far easier to understand cleanly.';

  return `${nuanceNote} Coming back to our thread: ${nextNode.openingPrompt}`;
}

export function stepScriptedGuide(input: StepGuideInput): StepGuideOutput {
  const {
    userText,
    actionChip,
    currentTopic,
    coveredTopics,
    usedDeepFollowUpTopics,
    exchangeCount,
    mbtiResult,
    crossCheckedDims,
    resolvingCrossCheckDim,
    emittedStanceIds = [],
  } = input;

  // 1. Handle chip shortcuts gracefully without pushing or diagnosing
  if (actionChip === 'rather_not_say') {
    const nextTopic = pickNextUncoveredTopic(currentTopic, [...coveredTopics, currentTopic], true);
    const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;
    return {
      guideReply: `Understood completely — we can leave that private. Shifting gears gently: ${nextNode.openingPrompt}`,
      nextTopic,
      markTopicCovered: currentTopic,
      extractedInsight: null,
      crisisTriggered: false,
    };
  }

  if (actionChip === 'skip' || actionChip === 'switch_topic') {
    const nextTopic = pickNextUncoveredTopic(currentTopic, coveredTopics, true);
    const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;
    const prefix =
      actionChip === 'skip'
        ? 'No problem — let’s skip past that one.'
        : 'Sure, let’s try a different angle.';
    return {
      guideReply: `${prefix} ${nextNode.openingPrompt}`,
      nextTopic,
      extractedInsight: null,
      crisisTriggered: false,
    };
  }

  // 2. CRISIS SAFETY FIRST — drop assessment immediately, store ZERO traits
  if (detectCrisisSignal(userText)) {
    return {
      guideReply: CRISIS_SUPPORT_REPLY,
      nextTopic: currentTopic,
      extractedInsight: null,
      crisisTriggered: true,
    };
  }

  // 3. If replying to an active MBTI cross-check question, confirm user voice wins!
  if (resolvingCrossCheckDim) {
    const insight = extractInsightFromTurn(currentTopic, userText, {
      userConfirmed: true,
      themeOverride: resolvingCrossCheckDim === 'EI' ? 'Communication' : resolvingCrossCheckDim === 'JP' ? 'Under stress' : 'Values',
      customInterpretation: `User-confirmed day-to-day reality (${resolvingCrossCheckDim} reflection overrides checklist guess)`,
    });

    const nextTopic = pickNextUncoveredTopic(currentTopic, coveredTopics, false);
    const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;

    return {
      guideReply: `Got it — your lived reality wins over the checklist every time. ${nextNode.openingPrompt}`,
      nextTopic,
      extractedInsight: insight,
      resolvedCrossCheckDim: resolvingCrossCheckDim,
      crisisTriggered: false,
    };
  }

  // 4. Normal substantive reply: reflect back in 1 human sentence + extract grounded insight
  const insight = extractInsightFromTurn(currentTopic, userText);
  const reflection = buildNeutralReflection(currentTopic, userText);
  const updatedCovered = coveredTopics.includes(currentTopic)
    ? coveredTopics
    : [...coveredTopics, currentTopic];

  // Check whether to raise a gentle Act 1 cross-check question
  const mismatch = detectMbtiMismatch(userText, mbtiResult, crossCheckedDims);
  if (mismatch) {
    return {
      guideReply: `${reflection} ${mismatch.question}`,
      nextTopic: currentTopic,
      markTopicCovered: currentTopic,
      extractedInsight: insight,
      crossCheckTriggeredDim: mismatch.dimension,
      crisisTriggered: false,
    };
  }

  // Deepen on the current topic once if response had real energy (>= 95 chars) and not deepened yet
  const currentNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === currentTopic)!;
  if (
    userText.trim().length >= 95 &&
    !usedDeepFollowUpTopics.includes(currentTopic) &&
    exchangeCount < 8
  ) {
    return {
      guideReply: `${reflection} ${currentNode.deepeningPrompt}`,
      nextTopic: currentTopic,
      markTopicCovered: currentTopic,
      markDeepUsed: currentTopic,
      extractedInsight: insight,
      crisisTriggered: false,
    };
  }

  const nextTopic = pickNextUncoveredTopic(currentTopic, updatedCovered, true);
  const nextNode = GUIDE_TOPIC_FLOW.find((n) => n.topic === nextTopic)!;
  const emitStanceCard = pickNextStanceForTurn(exchangeCount, emittedStanceIds, false);

  return {
    guideReply: `${reflection} ${nextNode.openingPrompt}`,
    reflectionOnly: reflection,
    nextTopic,
    markTopicCovered: currentTopic,
    extractedInsight: insight,
    emitStanceCard,
    crisisTriggered: false,
  };
}
