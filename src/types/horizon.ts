export type LookingForMode = 'friend' | 'study' | 'project' | 'conversation';

export type EngineStageName =
  | 'constraints'
  | 'sharedGround'
  | 'philosophicalAlignment'
  | 'complementaryDynamics'
  | 'practicalFit'
  | 'confidence';

export type QualitativeStageStatus =
  | 'Passed'
  | 'Filtered'
  | 'Strong'
  | 'Solid'
  | 'Emerging'
  | 'Not enough evidence';

export type MatchArchetype = 'shared_ground' | 'complementary' | 'practical';

export interface OrbSignature {
  warmHex: string;
  coolHex: string;
  facetedness: number; // 0 (organic/fluid) -> 1 (structured/crystalline)
  energy: number; // 0 (calm/reflective) -> 1 (kinetic/expressive)
}

export type MbtiDimension = 'EI' | 'SN' | 'TF' | 'JP';
export type MbtiPole = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P' | 'X';
export type MbtiClarity = 'Slight' | 'Moderate' | 'Clear';

export interface MbtiDimensionResult {
  pole: MbtiPole;
  lean: number; // -1 (pole A: E/S/T/J) .. +1 (pole B: I/N/F/P)
  clarity: MbtiClarity;
  userDisputed?: boolean;
}

export interface MbtiContextNote {
  questionId: string;
  prompt: string;
  note: string;
}

export interface MbtiAssessmentProfile {
  mode: 'quick' | 'full';
  dims: Record<MbtiDimension, MbtiDimensionResult>;
  disputed: MbtiDimension[];
  contextNotes: MbtiContextNote[];
  softLetters: string;
}

export type InsightTheme =
  | 'Values'
  | 'Communication'
  | 'Under stress'
  | 'Disagreement'
  | 'Goals'
  | 'Growth'
  | 'What I want from connections';

export type InsightVisibility = 'matching_only' | 'quotable';

export interface StudentInsight {
  id: string;
  theme: InsightTheme;
  interpretation: string;
  quote: string;
  userConfirmed: boolean;
  visibility: InsightVisibility;
  edited?: boolean;
  ruleId?: string;
  signalDimension?: string;
}

export type StancePosition = 'agree' | 'disagree' | 'mixed';

export interface StudentStance {
  statementId: string;
  statement: string;
  position: StancePosition;
  reasoning: string;
  visibility: InsightVisibility;
}

export interface StudentProfile {
  id: string;
  displayName: string;
  email: string;
  university: 'Horizon Demo University';
  program: string;
  year: string;
  mbti: string;
  mbtiProfile?: MbtiAssessmentProfile;
  insights?: StudentInsight[];
  stances?: StudentStance[];
  depth?: number;
  guideHighlights?: string[];
  interests: string[];
  goals: string[];
  values: string[];
  communicationStyle: string;
  copingStyle: string;
  conflictStyle: string;
  strengths: string[];
  growthAreas: string[];
  lookingFor: LookingForMode[];
  lifeStory: string;
  answeredCount: number;
  availabilityWindows: string[];
  isLoginPersona?: boolean;
  personaTagline?: string;
  orbSignature: OrbSignature;
}

export interface EvidenceSourceRef {
  anchorField: string;
  anchorQuote: string;
  anchorVisibility?: InsightVisibility;
  candidateField: string;
  candidateQuote: string;
  candidateVisibility?: InsightVisibility;
}

export interface EvidenceItem {
  id: string;
  stage: EngineStageName;
  section:
    | 'sharedGround'
    | 'alignedPerspectives'
    | 'complementaryDynamics'
    | 'practicalReadiness'
    | 'differences';
  kind: 'positive' | 'difference' | 'practical';
  claim: string;
  fromAnswers: EvidenceSourceRef;
}

export interface ConversationStarterItem {
  id: string;
  prompt: string;
  fromAnswers: EvidenceSourceRef;
}

export interface StageDiagnostics {
  stage: EngineStageName;
  label: string;
  status: QualitativeStageStatus;
  dotLevel: 0 | 1 | 2 | 3 | 4; // non-numeric visual meter for Tour Mode only
  summary: string;
  evidenceCount: number;
  internalScore: number; // INTERNAL ENGINE ONLY — never pass into card/UI score strings
  evidence: EvidenceItem[];
}

export interface MatchExplanationCard {
  headline: string;
  whyMightConnect: string;
  leadArchetype: MatchArchetype;
  evidenceTierLabel: 'Emerging' | 'Solid' | 'Strong';
  sharedGround: EvidenceItem[];
  alignedPerspectives: EvidenceItem[];
  complementaryDynamics: EvidenceItem[];
  differencesToNotice: EvidenceItem[];
  practicalReadiness: EvidenceItem[];
  conversationStarters: ConversationStarterItem[];
}

export interface RankedMatchResult {
  candidate: StudentProfile;
  card: MatchExplanationCard;
  stages: StageDiagnostics[];
  internalRankComposite: number; // strictly internal sort key, never shown to students
}

export interface DiscoveryEvaluationResult {
  insufficientEvidence: boolean;
  userConfidenceTier: 'Emerging' | 'Solid' | 'Strong';
  missingPrompts: string[];
  gentleNotice?: string;
  matches: RankedMatchResult[];
  evaluatedCount: number;
}
