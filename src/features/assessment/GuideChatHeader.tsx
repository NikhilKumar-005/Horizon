import React from 'react';
import { GuideOrb } from '@/features/assessment/GuideOrb';

interface GuideChatHeaderProps {
  thinking: boolean;
  reducedMotion: boolean;
  guideSource: 'initial' | 'api' | 'fallback' | 'safety';
  judgeMode: boolean;
  crisisTriggered: boolean;
  autofilling: boolean;
  evidenceCountTotal: number;
  onAutofill: () => void;
  onBackToAct1: () => void;
  onOpenMobileSheet: () => void;
}

export const GuideChatHeader: React.FC<GuideChatHeaderProps> = ({
  thinking,
  reducedMotion,
  guideSource,
  judgeMode,
  crisisTriggered,
  autofilling,
  evidenceCountTotal,
  onAutofill,
  onBackToAct1,
  onOpenMobileSheet,
}) => (
  <>
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(243,238,230,0.1)] pb-4">
      <div className="flex items-center gap-3.5">
        <GuideOrb thinking={thinking} reducedMotion={reducedMotion} />
        <div>
          <p className="font-tech text-[0.68rem] uppercase tracking-[0.16em] text-[#34D1BF]">
            Act 2 · The Guide{' '}
            {guideSource === 'api'
              ? '(Live Endpoint)'
              : guideSource === 'fallback'
                ? '(Offline Script)'
                : ''}
          </p>
          <h1 id="act2-guide-heading" className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
            Beyond the rough sketch
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {judgeMode && !crisisTriggered && (
          <button
            type="button"
            onClick={onAutofill}
            className={`min-h-[38px] rounded-full border px-3.5 py-1 font-tech text-[0.65rem] uppercase tracking-[0.1em] transition-colors ${
              autofilling
                ? 'border-[#FF8552] bg-[rgba(235,107,58,0.18)] text-[#FFAD87]'
                : 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.1)] text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.2)]'
            }`}
          >
            {autofilling ? 'Stop sample stream' : 'Autofill a sample conversation'}
          </button>
        )}

        <button
          type="button"
          onClick={onBackToAct1}
          className="min-h-[38px] rounded-full border border-[rgba(243,238,230,0.18)] px-3.5 py-1 text-xs text-[#C5CDD8] hover:text-[#F3EEE6]"
        >
          ← Act 1 sketch
        </button>
      </div>
    </header>

    {/* Mobile/tablet evidence trigger cleanly inline above thread (zero overlap over cards) */}
    <div className="lg:hidden mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[rgba(234,180,122,0.28)] bg-[rgba(7,9,15,0.68)] px-3.5 py-2.5">
      <span className="text-xs text-[#C5CDD8]">
        {evidenceCountTotal} note{evidenceCountTotal === 1 ? '' : 's'} & stances captured
      </span>
      <button
        type="button"
        onClick={onOpenMobileSheet}
        className="min-h-[34px] inline-flex items-center gap-2 rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] px-3.5 py-1 text-xs font-medium text-[#6BE5D7] hover:bg-[rgba(52,209,191,0.2)]"
      >
        <span className="h-2 w-2 rounded-full bg-[#34D1BF]" aria-hidden="true" />
        <span>What I’m understanding ({evidenceCountTotal})</span>
      </button>
    </div>
  </>
);
