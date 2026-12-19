import type {
  EvidenceItem,
  LookingForMode,
  StageDiagnostics,
  StudentProfile,
} from '../types/horizon';

export interface ConstraintsOutcome {
  passed: boolean;
  sharedModes: LookingForMode[];
  reason?: string;
  stage: StageDiagnostics;
}

export function evaluateConstraints(
  anchor: StudentProfile,
  candidate: StudentProfile,
  requestedMode?: LookingForMode | 'all'
): ConstraintsOutcome {
  if (anchor.id === candidate.id) {
    return {
      passed: false,
      sharedModes: [],
      reason: 'Same student profile',
      stage: {
        stage: 'constraints',
        label: '1. Basic Constraints',
        status: 'Filtered',
        dotLevel: 0,
        summary: 'Excluded self-comparison cleanly.',
        evidenceCount: 0,
        internalScore: 0,
        evidence: [],
      },
    };
  }

  if (candidate.answeredCount < 6) {
    return {
      passed: false,
      sharedModes: [],
      reason: `${candidate.displayName} has not shared enough reflections yet`,
      stage: {
        stage: 'constraints',
        label: '1. Basic Constraints',
        status: 'Filtered',
        dotLevel: 1,
        summary: 'Candidate profile still completing onboarding baseline.',
        evidenceCount: 0,
        internalScore: 0,
        evidence: [],
      },
    };
  }

  if (anchor.university !== candidate.university) {
    return {
      passed: false,
      sharedModes: [],
      reason: 'Campus boundary mismatch',
      stage: {
        stage: 'constraints',
        label: '1. Basic Constraints',
        status: 'Filtered',
        dotLevel: 0,
        summary: 'Both students must belong to the same university network.',
        evidenceCount: 0,
        internalScore: 0,
        evidence: [],
      },
    };
  }

  const sharedModes = anchor.lookingFor.filter((m) => candidate.lookingFor.includes(m));
  if (requestedMode && requestedMode !== 'all') {
    if (!anchor.lookingFor.includes(requestedMode) || !candidate.lookingFor.includes(requestedMode)) {
      return {
        passed: false,
        sharedModes,
        reason: `Both students have not opted into ${requestedMode} discovery.`,
        stage: {
          stage: 'constraints',
          label: '1. Basic Constraints',
          status: 'Filtered',
          dotLevel: 1,
          summary: `Neither side shares the selected ${requestedMode} mode.`,
          evidenceCount: 0,
          internalScore: 0,
          evidence: [],
        },
      };
    }
  } else if (sharedModes.length === 0) {
    return {
      passed: false,
      sharedModes: [],
      reason: 'No overlapping connection intent (friend / study / project / conversation).',
      stage: {
        stage: 'constraints',
        label: '1. Basic Constraints',
        status: 'Filtered',
        dotLevel: 1,
        summary: 'Looking-for modes do not intersect.',
        evidenceCount: 0,
        internalScore: 0,
        evidence: [],
      },
    };
  }

  const modeList =
    requestedMode && requestedMode !== 'all' ? requestedMode : sharedModes.join(', ');

  const evidence: EvidenceItem[] = [
    {
      id: `const-${anchor.id}-${candidate.id}`,
      stage: 'constraints',
      section: 'practicalReadiness',
      kind: 'practical',
      claim: `Both are active at ${anchor.university} and open to ${modeList}.`,
      fromAnswers: {
        anchorField: 'Looking for',
        anchorQuote: anchor.lookingFor.join(', '),
        candidateField: 'Looking for',
        candidateQuote: candidate.lookingFor.join(', '),
      },
    },
  ];

  return {
    passed: true,
    sharedModes,
    stage: {
      stage: 'constraints',
      label: '1. Basic Constraints',
      status: 'Passed',
      dotLevel: 4,
      summary: `University boundary verified; open to ${modeList}.`,
      evidenceCount: 1,
      internalScore: 1,
      evidence,
    },
  };
}
