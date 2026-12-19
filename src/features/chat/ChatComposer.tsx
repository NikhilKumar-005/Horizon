import React from 'react';
import type { ConversationStarterItem } from '@/types/horizon';

interface ChatComposerProps {
  inputId: string;
  inputRef: React.RefObject<HTMLInputElement>;
  candidateName: string;
  starters: ConversationStarterItem[];
  draft: string;
  typing: boolean;
  onChangeDraft: (next: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  inputId,
  inputRef,
  candidateName,
  starters,
  draft,
  typing,
  onChangeDraft,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="border-t border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.45)] p-4 sm:p-5 space-y-3"
    >
      {starters.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-tech text-[0.6rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
            Tap a conversation starter from your match card
          </p>
          <div className="flex flex-wrap gap-2">
            {starters.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  onChangeDraft(st.prompt);
                  inputRef.current?.focus();
                }}
                className="min-h-[34px] max-w-full rounded-full border border-[rgba(235,107,58,0.32)] bg-[rgba(235,107,58,0.08)] px-3 py-1 text-left text-xs text-[#F3EEE6] hover:border-[#FF8552] hover:bg-[rgba(235,107,58,0.16)] truncate"
                title={st.prompt}
              >
                {st.prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <label htmlFor={inputId} className="sr-only">
          Message {candidateName}
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          maxLength={500}
          disabled={typing}
          value={draft}
          onChange={(e) => onChangeDraft(e.target.value)}
          placeholder={`Write to ${candidateName}…`}
          className="flex-1 min-h-[44px] rounded-full border border-[rgba(243,238,230,0.2)] bg-[rgba(14,19,29,0.9)] px-4 text-sm text-[#F3EEE6] placeholder:text-[#7C8798] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={typing || draft.trim().length === 0}
          className="min-h-[44px] shrink-0 rounded-full bg-[#F3EEE6] px-6 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-45"
        >
          Send message
        </button>
      </div>
    </form>
  );
};
