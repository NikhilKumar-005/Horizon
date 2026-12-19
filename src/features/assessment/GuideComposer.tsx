import React from 'react';

interface GuideComposerProps {
  textareaId: string;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  draft: string;
  thinking: boolean;
  autofilling: boolean;
  crisisTriggered: boolean;
  exchangeCount: number;
  onDraftChange: (val: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onRunChip: (chip: 'skip' | 'rather_not_say' | 'switch_topic') => void;
  onLeaveCrisis: () => void;
  onProceedToAct3: () => void;
}

export const GuideComposer: React.FC<GuideComposerProps> = ({
  textareaId,
  textareaRef,
  draft,
  thinking,
  autofilling,
  crisisTriggered,
  exchangeCount,
  onDraftChange,
  onKeyDown,
  onSubmit,
  onRunChip,
  onLeaveCrisis,
  onProceedToAct3,
}) => {
  if (crisisTriggered) {
    return (
      <div
        role="status"
        className="mt-5 rounded-2xl border border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.1)] p-5"
      >
        <p className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#EAB47A]">
          Support Comes First · Assessment Paused
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#F3EEE6]">
          We stopped collecting reflections and stored nothing from what you shared. Please reach
          out to a friend, campus counselor, or call/text{' '}
          <strong className="font-semibold">988</strong> (or local emergency support).
        </p>
        <div className="mt-4">
          <button
            type="button"
            onClick={onLeaveCrisis}
            className="min-h-[42px] rounded-full border border-[rgba(243,238,230,0.24)] px-4 py-1.5 text-xs text-[#E3E7EE] hover:text-[#F3EEE6]"
          >
            Leave conversation safely
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 border-t border-[rgba(243,238,230,0.1)] pt-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={textareaId} className="text-xs italic text-[#A8B1BE]">
          Take your time — specific stories from real weeks help far more than abstractions.
        </label>
        {draft.length >= 900 && (
          <span className="font-tech text-[0.66rem] text-[#7C8798]">{draft.length} / 1500</span>
        )}
      </div>

      <textarea
        ref={textareaRef}
        id={textareaId}
        rows={3}
        maxLength={1500}
        disabled={thinking || autofilling}
        value={draft}
        onChange={(e) => onDraftChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Write naturally here (Shift+Enter for new line, Enter to send)…"
        className="w-full min-h-[84px] resize-y rounded-2xl border border-[rgba(243,238,230,0.2)] bg-[rgba(7,9,15,0.78)] p-3.5 text-sm leading-relaxed text-[#F3EEE6] placeholder:text-[#7C8798] disabled:opacity-60"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={thinking || autofilling}
            onClick={() => onRunChip('skip')}
            className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.16)] px-3 py-1 text-xs text-[#A8B1BE] hover:border-[#F3EEE6] hover:text-[#F3EEE6]"
          >
            Skip this one
          </button>
          <button
            type="button"
            disabled={thinking || autofilling}
            onClick={() => onRunChip('rather_not_say')}
            className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.16)] px-3 py-1 text-xs text-[#A8B1BE] hover:border-[#EAB47A] hover:text-[#EAB47A]"
          >
            I’d rather not say
          </button>
          <button
            type="button"
            disabled={thinking || autofilling}
            onClick={() => onRunChip('switch_topic')}
            className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.16)] px-3 py-1 text-xs text-[#A8B1BE] hover:border-[#34D1BF] hover:text-[#34D1BF]"
          >
            Ask me something different
          </button>
        </div>

        <button
          type="submit"
          disabled={thinking || autofilling || draft.trim().length === 0}
          className="min-h-[42px] rounded-full bg-[#F3EEE6] px-5 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-45"
        >
          Send reply
        </button>
      </div>

      {exchangeCount >= 5 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(52,209,191,0.34)] bg-[rgba(52,209,191,0.08)] px-4 py-3">
          <p className="text-xs text-[#E3E7EE]">
            We’ve covered enough depth to review — keep talking as long as you like, or wrap up.
          </p>
          <button
            type="button"
            onClick={onProceedToAct3}
            className="min-h-[40px] shrink-0 rounded-full bg-[#34D1BF] px-4 py-1.5 text-xs font-semibold text-[#07090F] hover:bg-[#6BE5D7]"
          >
            I think I’ve got a picture. Wrap up? →
          </button>
        </div>
      )}
    </form>
  );
};
