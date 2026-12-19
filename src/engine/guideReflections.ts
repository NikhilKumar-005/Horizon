import { GUIDE_TOPIC_FLOW, type GuideTopicId } from '../data/guideScriptData';
import type {
  InsightTheme,
  MbtiAssessmentProfile,
  MbtiDimension,
  StudentInsight,
} from '../types/horizon';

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

export function buildNeutralReflection(topic: GuideTopicId, userText: string): string {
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
