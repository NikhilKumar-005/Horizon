import type { ProfileOverrides } from '../lib/demoStore';
import type { LookingForMode, RankedMatchResult, StudentProfile } from '../types/horizon';

export interface WhatIfOption {
  id: string;
  label: string;
  shortDiffReason: string;
  valueText: string;
}

export const WHATIF_COPING_OPTIONS: WhatIfOption[] = [
  {
    id: 'cope-space',
    label: 'Take quiet space first',
    shortDiffReason: 'prefer stepping into quiet solo reflection first',
    valueText:
      'Processes heavy academic stress alone first through quiet walks and organizing notes before talking things through.',
  },
  {
    id: 'cope-talk',
    label: 'Talk stress through aloud',
    shortDiffReason: 'now prefer talking stress through out loud',
    valueText:
      'Talks stress through out loud with trusted people and sketches ideas aloud to turn pressure into calm motion.',
  },
  {
    id: 'cope-hands',
    label: 'Reset through hands-on focus',
    shortDiffReason: 'favor quiet practical workshop or trail decompression',
    valueText:
      'Processes stress physically by tuning hardware prototypes or cycling a quiet trail alone before returning calm.',
  },
  {
    id: 'cope-listen',
    label: 'Journal + one steady listener',
    shortDiffReason: 'lean on private reflection plus one patient listener',
    valueText:
      'Writes out tangled feelings patiently first, then leans on one calm attentive listener without rushing solutions.',
  },
];

export const WHATIF_COMM_OPTIONS: WhatIfOption[] = [
  {
    id: 'comm-async',
    label: 'Async notes & 1-on-1 depth',
    shortDiffReason: 'async written notes',
    valueText:
      'Prefers periodic unhurried written notes and focused 1-on-1 conversations over constant group messaging.',
  },
  {
    id: 'comm-brainstorm',
    label: 'Expressive brainstorms & debriefs',
    shortDiffReason: 'expressive brainstorming and candid studio debriefs',
    valueText:
      'Expressive, brainstorm-friendly, likes quick voice memos paired with candid in-person studio debriefs.',
  },
  {
    id: 'comm-concise',
    label: 'Concise & structured check-ins',
    shortDiffReason: 'clear concise agendas side by side',
    valueText:
      'Concise, grounded, prefers clear agendas and working side by side over sprawling abstract meetings.',
  },
  {
    id: 'comm-slow',
    label: 'Unhurried attentive listening',
    shortDiffReason: 'slow unhurried conversations',
    valueText:
      'Thoughtful, attentive listener who favors slow one-on-one conversation with real room for silence.',
  },
];

export const WHATIF_GOAL_OPTIONS: WhatIfOption[] = [
  {
    id: 'goal-ml',
    label: 'Systems / ML rigor & accessibility',
    shortDiffReason: 'interpretability and technical civic tooling goals',
    valueText:
      'Publish careful research in mechanistic interpretability and partner on high-rigor civic accessibility software.',
  },
  {
    id: 'goal-venture',
    label: 'Campus social venture & co-design',
    shortDiffReason: 'community design and accessible everyday prototypes',
    valueText:
      'Launch a tactile campus social venture and co-design inclusive mutual-aid support tools with real student stories.',
  },
  {
    id: 'goal-hardware',
    label: 'Physical hardware & fabrication builds',
    shortDiffReason: 'hands-on assistive robotics and hardware prototyping',
    valueText:
      'Co-build a durable physical assistive robotics prototype cleanly ahead of placement interviews.',
  },
  {
    id: 'goal-writing',
    label: 'Essays, cinema & slow dialogue',
    shortDiffReason: 'literature, counseling, and unhurried dialogue',
    valueText:
      'Write reflective campus essays and cultivate patient peer-listening conversations without social performance.',
  },
];

export const WHATIF_LOOKING_FOR_OPTIONS: { id: LookingForMode; label: string }[] = [
  { id: 'friend', label: 'Friend' },
  { id: 'study', label: 'Study partner' },
  { id: 'project', label: 'Project collaborator' },
  { id: 'conversation', label: 'Deep conversation' },
];

export interface WhatIfDraftState {
  copingId: string;
  commId: string;
  goalId: string;
  lookingFor: LookingForMode[];
}

function closestOptionId(currentText: string, options: WhatIfOption[]): string {
  const lower = currentText.toLowerCase();
  if (lower.includes('alone first') || lower.includes('quiet walks') || lower.includes('solitary')) {
    const m = options.find((o) => o.id.includes('space') || o.id.includes('async') || o.id.includes('ml'));
    if (m) return m.id;
  }
  if (lower.includes('out loud') || lower.includes('talk stress through') || lower.includes('voice memos')) {
    const m = options.find((o) => o.id.includes('talk') || o.id.includes('brainstorm'));
    if (m) return m.id;
  }
  if (lower.includes('hardware') || lower.includes('workshop') || lower.includes('concise') || lower.includes('agenda')) {
    const m = options.find((o) => o.id.includes('hands') || o.id.includes('concise') || o.id.includes('hardware'));
    if (m) return m.id;
  }
  if (lower.includes('listen') || lower.includes('journal') || lower.includes('essays') || lower.includes('slow')) {
    const m = options.find((o) => o.id.includes('listen') || o.id.includes('slow') || o.id.includes('writing'));
    if (m) return m.id;
  }
  if (lower.includes('venture') || lower.includes('community') || lower.includes('mutual-aid')) {
    const m = options.find((o) => o.id.includes('venture') || o.id.includes('brainstorm'));
    if (m) return m.id;
  }
  return options[0].id;
}

export function deriveInitialWhatIfDraft(anchor: StudentProfile): WhatIfDraftState {
  return {
    copingId: closestOptionId(anchor.copingStyle, WHATIF_COPING_OPTIONS),
    commId: closestOptionId(anchor.communicationStyle, WHATIF_COMM_OPTIONS),
    goalId: closestOptionId(anchor.goals[0] ?? '', WHATIF_GOAL_OPTIONS),
    lookingFor: anchor.lookingFor.length > 0 ? [...anchor.lookingFor] : ['friend', 'project'],
  };
}

export function buildWhatIfOverridesFromDraft(
  anchor: StudentProfile,
  draft: WhatIfDraftState
): ProfileOverrides {
  const copingOpt =
    WHATIF_COPING_OPTIONS.find((o) => o.id === draft.copingId) ?? WHATIF_COPING_OPTIONS[0];
  const commOpt =
    WHATIF_COMM_OPTIONS.find((o) => o.id === draft.commId) ?? WHATIF_COMM_OPTIONS[0];
  const goalOpt =
    WHATIF_GOAL_OPTIONS.find((o) => o.id === draft.goalId) ?? WHATIF_GOAL_OPTIONS[0];

  const baseInsights = (anchor.insights ?? []).filter(
    (ins) =>
      ins.theme !== 'Under stress' &&
      ins.theme !== 'Communication' &&
      ins.theme !== 'Goals'
  );

  const syntheticWhatIfInsights = [
    ...baseInsights,
    {
      id: `whatif-stress-${anchor.id}`,
      theme: 'Under stress' as const,
      interpretation: copingOpt.label,
      quote: copingOpt.valueText,
      userConfirmed: true,
      visibility: 'matching_only' as const,
    },
    {
      id: `whatif-comm-${anchor.id}`,
      theme: 'Communication' as const,
      interpretation: commOpt.label,
      quote: commOpt.valueText,
      userConfirmed: true,
      visibility: 'matching_only' as const,
    },
    {
      id: `whatif-goal-${anchor.id}`,
      theme: 'Goals' as const,
      interpretation: goalOpt.label,
      quote: goalOpt.valueText,
      userConfirmed: true,
      visibility: 'matching_only' as const,
    },
  ];

  return {
    copingStyle: copingOpt.valueText,
    communicationStyle: commOpt.valueText,
    goals: [goalOpt.valueText, ...anchor.goals.slice(1)],
    lookingFor: draft.lookingFor.length > 0 ? [...draft.lookingFor] : ['friend'],
    insights: syntheticWhatIfInsights,
  };
}

export function describeWhatIfShift(
  beforeMatches: RankedMatchResult[],
  afterMatches: RankedMatchResult[],
  draft: WhatIfDraftState
): string {
  const copingOpt =
    WHATIF_COPING_OPTIONS.find((o) => o.id === draft.copingId) ?? WHATIF_COPING_OPTIONS[0];
  const commOpt =
    WHATIF_COMM_OPTIONS.find((o) => o.id === draft.commId) ?? WHATIF_COMM_OPTIONS[0];

  if (afterMatches.length === 0) {
    return 'Too few peers share those selected filters right now — try widening what you look for.';
  }

  for (let newIdx = 0; newIdx < afterMatches.length; newIdx += 1) {
    const candidate = afterMatches[newIdx].candidate;
    const oldIdx = beforeMatches.findIndex((m) => m.candidate.id === candidate.id);
    if (oldIdx === -1) {
      return `${candidate.displayName} entered your top 3 because you ${copingOpt.shortDiffReason} with ${commOpt.shortDiffReason}.`;
    }
    if (newIdx < oldIdx) {
      return `${candidate.displayName} moved up because you ${copingOpt.shortDiffReason} and favor ${commOpt.shortDiffReason}.`;
    }
  }

  return `Top 3 order held steady — open any tab to inspect how the evidence behind ${afterMatches[0].candidate.displayName} updated.`;
}
