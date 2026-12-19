import React from 'react';
import { Act2EvidencePanel } from '@/features/assessment/Act2EvidencePanel';
import { GuideMobileEvidenceSheet } from '@/features/assessment/GuideMobileEvidenceSheet';
import type { InsightTheme, StudentInsight, StudentStance } from '@/types/horizon';

interface GuideAsidePanelsProps {
  insights: StudentInsight[];
  stances: StudentStance[];
  coveredThemes: InsightTheme[];
  activeTheme?: InsightTheme;
  reducedMotion: boolean;
  mobileSheetOpen: boolean;
  onCloseMobileSheet: () => void;
  onEditInsight: (id: string, next: string) => void;
  onRemoveInsight: (id: string) => void;
  onFlagNotRight: (ins: StudentInsight) => void;
  onEditStanceReasoning: (statementId: string, nextReasoning: string) => void;
  onRemoveStance: (statementId: string) => void;
}

export const GuideAsidePanels: React.FC<GuideAsidePanelsProps> = ({
  insights,
  stances,
  coveredThemes,
  activeTheme,
  reducedMotion,
  mobileSheetOpen,
  onCloseMobileSheet,
  onEditInsight,
  onRemoveInsight,
  onFlagNotRight,
  onEditStanceReasoning,
  onRemoveStance,
}) => (
  <>
    <aside
      aria-label="What I'm understanding"
      className="hidden lg:block sticky top-20 rounded-3xl border border-[rgba(243,238,230,0.12)] bg-[rgba(14,19,29,0.82)] p-6 max-h-[calc(100vh-7rem)] overflow-y-auto"
    >
      <Act2EvidencePanel
        insights={insights}
        stances={stances}
        coveredThemes={coveredThemes}
        activeTheme={activeTheme}
        reducedMotion={reducedMotion}
        onEditInsight={onEditInsight}
        onRemoveInsight={onRemoveInsight}
        onFlagNotRight={onFlagNotRight}
        onEditStanceReasoning={onEditStanceReasoning}
        onRemoveStance={onRemoveStance}
      />
    </aside>

    <GuideMobileEvidenceSheet
      open={mobileSheetOpen}
      onClose={onCloseMobileSheet}
      insights={insights}
      stances={stances}
      coveredThemes={coveredThemes}
      activeTheme={activeTheme}
      reducedMotion={reducedMotion}
      onEditInsight={onEditInsight}
      onRemoveInsight={onRemoveInsight}
      onFlagNotRight={onFlagNotRight}
      onEditStanceReasoning={onEditStanceReasoning}
      onRemoveStance={onRemoveStance}
    />
  </>
);
