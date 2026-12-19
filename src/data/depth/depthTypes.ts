import type {
  InsightTheme,
  InsightVisibility,
  MbtiDimension,
  StancePosition,
} from '../../types/horizon';

export interface StanceSpec {
  id: string;
  position: StancePosition;
  reasoning: string;
  visibility?: InsightVisibility;
}

export interface InsightSpec {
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
