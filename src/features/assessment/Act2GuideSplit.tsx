import React from 'react';
import { ServiceWakingNotice } from '@/components/ui/ServiceWakingNotice';
import { GuideAsidePanels } from '@/features/assessment/GuideAsidePanels';
import { GuideChatHeader } from '@/features/assessment/GuideChatHeader';
import { GuideComposer } from '@/features/assessment/GuideComposer';
import { GuideTranscriptList } from '@/features/assessment/GuideTranscriptList';
import { useAct2GuideController } from '@/features/assessment/useAct2GuideController';

interface Act2GuideSplitProps {
  reducedMotion: boolean;
  onBackToAct1: () => void;
  onProceedToAct3: () => void;
  onExchangeProgress?: (exchangeCount: number) => void;
}

export const Act2GuideSplit: React.FC<Act2GuideSplitProps> = ({
  reducedMotion,
  onBackToAct1,
  onProceedToAct3,
  onExchangeProgress,
}) => {
  const {
    s,
    draft,
    thinking,
    autofilling,
    mobileSheetOpen,
    setMobileSheetOpen,
    guideSource,
    guideWakingNotice,
    retryLiveSignals,
    textareaRef,
    threadEndRef,
    textareaId,
    coveredThemes,
    activeTheme,
    handleDraftChange,
    runTurn,
    handleSaveInlineStance,
    handleFlagNotRight,
    handleAutofillSampleConversation,
  } = useAct2GuideController(reducedMotion, onExchangeProgress);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runTurn(draft);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runTurn(draft);
    }
  };

  const evidenceCountTotal = s.insights.length + s.stances.length;

  return (
    <section
      aria-labelledby="act2-guide-heading"
      className="grid gap-6 lg:grid-cols-[1.22fr_0.92fr] lg:items-start"
    >
      {/* LEFT: Guide Chat + Inline Stance Cards */}
      <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.9)] p-5 sm:p-6 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)] flex flex-col">
        <GuideChatHeader
          thinking={thinking}
          reducedMotion={reducedMotion}
          guideSource={guideSource}
          judgeMode={s.judgeMode}
          crisisTriggered={s.crisisTriggered}
          autofilling={autofilling}
          evidenceCountTotal={evidenceCountTotal}
          onAutofill={() => void handleAutofillSampleConversation()}
          onBackToAct1={onBackToAct1}
          onOpenMobileSheet={() => setMobileSheetOpen(true)}
        />

        <GuideTranscriptList
          messages={s.messages}
          stances={s.stances}
          thinking={thinking}
          autofilling={autofilling}
          crisisTriggered={s.crisisTriggered}
          reducedMotion={reducedMotion}
          threadEndRef={threadEndRef}
          onSaveStance={handleSaveInlineStance}
        />

        <GuideComposer
          textareaId={textareaId}
          textareaRef={textareaRef}
          draft={draft}
          thinking={thinking}
          autofilling={autofilling}
          crisisTriggered={s.crisisTriggered}
          exchangeCount={s.exchangeCount}
          onDraftChange={handleDraftChange}
          onKeyDown={handleKeyDown}
          onSubmit={handleSubmit}
          onRunChip={(chip) => void runTurn('', chip)}
          onLeaveCrisis={() => {
            s.clearAssessmentDirty();
            s.setGuideCrisisTriggered(false);
            onBackToAct1();
          }}
          onProceedToAct3={onProceedToAct3}
        />
      </div>

      {/* DESKTOP RIGHT PANEL & MOBILE DRAWER: Live Evidence Panel + 7-Star Constellation */}
      <div className="space-y-4">
        {guideWakingNotice && (
          <ServiceWakingNotice
            compact
            body="Live signal extraction is waking up — your reflection card was captured locally and you can retry live signal tagging anytime."
            onRetry={retryLiveSignals}
          />
        )}
        <GuideAsidePanels
        insights={s.insights}
        stances={s.stances}
        coveredThemes={coveredThemes}
        activeTheme={activeTheme}
        reducedMotion={reducedMotion}
        mobileSheetOpen={mobileSheetOpen}
        onCloseMobileSheet={() => setMobileSheetOpen(false)}
        onEditInsight={(id, next) => {
          const target = s.insights.find((item) => item.id === id);
          if (target) {
            s.recordRuleFeedback(
              target.ruleId ?? `insight:${target.theme.toLowerCase()}`,
              target.signalDimension ?? target.theme,
              true
            );
          }
          s.updateInsight(id, { interpretation: next, userConfirmed: true, edited: true });
        }}
        onRemoveInsight={(id) => {
          const target = s.insights.find((item) => item.id === id);
          if (target) {
            s.recordRuleFeedback(
              target.ruleId ?? `insight:${target.theme.toLowerCase()}`,
              target.signalDimension ?? target.theme,
              false
            );
          }
          s.removeInsight(id);
        }}
        onFlagNotRight={handleFlagNotRight}
        onEditStanceReasoning={(statementId, nextReasoning) => {
          const existing = s.stances.find((st) => st.statementId === statementId);
          if (existing) s.upsertStance({ ...existing, reasoning: nextReasoning });
        }}
        onRemoveStance={(statementId) => s.removeStance(statementId)}
      />
      </div>
    </section>
  );
};
