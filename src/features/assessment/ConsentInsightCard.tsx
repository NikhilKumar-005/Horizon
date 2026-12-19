import React, { useState } from 'react';
import type { StudentInsight } from '@/types/horizon';

interface ConsentInsightCardProps {
  insight: StudentInsight;
  onSaveInterpretation: (id: string, nextInterpretation: string) => void;
  onConfirmRemove: (insight: StudentInsight) => void;
  onToggleVisibility: (insight: StudentInsight, target: 'matching_only' | 'quotable') => void;
}

export const ConsentInsightCard: React.FC<ConsentInsightCardProps> = ({
  insight,
  onSaveInterpretation,
  onConfirmRemove,
  onToggleVisibility,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(insight.interpretation);
  const isQuotable = insight.visibility === 'quotable';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.68)] p-4 sm:p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[rgba(52,209,191,0.34)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#6FB8B0]">
            {insight.theme}
          </span>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setDraft(insight.interpretation);
              }}
              className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#C5CDD8] hover:text-[#34D1BF]"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onConfirmRemove(insight)}
              className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#A8B1BE] hover:text-[#FF8552]"
            >
              Remove
            </button>
          </div>
        </div>

        {editing ? (
          <div className="mt-2.5 space-y-2">
            <input
              type="text"
              aria-label="Edit reflection summary"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full min-h-[38px] rounded-lg border border-[rgba(52,209,191,0.45)] bg-[rgba(14,19,29,0.9)] px-3 text-xs text-[#F3EEE6]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (draft.trim()) onSaveInterpretation(insight.id, draft.trim());
                  setEditing(false);
                }}
                className="min-h-[32px] rounded-full bg-[#34D1BF] px-3 text-xs font-semibold text-[#07090F]"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-[32px] rounded-full border border-[rgba(243,238,230,0.2)] px-3 text-xs text-[#A8B1BE]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-2.5 text-sm font-medium text-[#F3EEE6]">{insight.interpretation}</p>
        )}

        <p className="mt-2 border-l-2 border-[rgba(235,107,58,0.5)] pl-3 text-xs italic leading-relaxed text-[#C5CDD8]">
          “{insight.quote}”
        </p>
      </div>

      <div
        className="mt-4 pt-3 border-t border-[rgba(243,238,230,0.09)] flex flex-col gap-1.5"
        role="group"
        aria-label={`Visibility for ${insight.theme}`}
      >
        <button
          type="button"
          aria-pressed={!isQuotable}
          onClick={() => onToggleVisibility(insight, 'matching_only')}
          className={`min-h-[36px] w-full text-left rounded-xl border px-3 py-1.5 text-xs transition-colors ${
            !isQuotable
              ? 'border-[rgba(243,238,230,0.38)] bg-[rgba(243,238,230,0.1)] text-[#F3EEE6]'
              : 'border-[rgba(243,238,230,0.12)] text-[#7C8798] hover:text-[#C5CDD8]'
          }`}
        >
          {!isQuotable ? '● ' : '○ '}Used for matching only
        </button>

        <button
          type="button"
          aria-pressed={isQuotable}
          onClick={() => onToggleVisibility(insight, 'quotable')}
          className={`min-h-[36px] w-full text-left rounded-xl border px-3 py-1.5 text-xs transition-colors ${
            isQuotable
              ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
              : 'border-[rgba(243,238,230,0.12)] text-[#A8B1BE] hover:border-[rgba(52,209,191,0.45)]'
          }`}
        >
          {isQuotable ? '● ' : '○ '}Can be quoted to a match (they will see this sentence)
        </button>
      </div>
    </article>
  );
};
