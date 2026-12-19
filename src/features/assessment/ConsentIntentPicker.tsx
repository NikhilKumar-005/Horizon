import React from 'react';
import type { LookingForMode } from '@/types/horizon';

const MODE_OPTIONS: { id: LookingForMode; label: string }[] = [
  { id: 'friend', label: 'Friend' },
  { id: 'study', label: 'Study partner' },
  { id: 'project', label: 'Project collaborator' },
  { id: 'conversation', label: 'Deep conversation' },
];

const WINDOW_OPTIONS = [
  'weekday mornings',
  'weekday afternoons',
  'weekday evenings',
  'saturday afternoons',
  'sunday afternoons',
];

interface ConsentIntentPickerProps {
  lookingFor: LookingForMode[];
  availabilityWindows: string[];
  onToggleLookingFor: (mode: LookingForMode) => void;
  onToggleWindow: (win: string) => void;
}

export const ConsentIntentPicker: React.FC<ConsentIntentPickerProps> = ({
  lookingFor,
  availabilityWindows,
  onToggleLookingFor,
  onToggleWindow,
}) => (
  <section
    aria-label="Connection intent and campus timing"
    className="grid gap-4 rounded-2xl border border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.52)] p-4 sm:grid-cols-2"
  >
    <div>
      <p className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#C5CDD8] mb-2">
        Open to connecting as
      </p>
      <div className="flex flex-wrap gap-2">
        {MODE_OPTIONS.map((m) => {
          const active = lookingFor.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleLookingFor(m.id)}
              className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs transition-colors ${
                active
                  ? 'border-[#EB6B3A] bg-[rgba(235,107,58,0.18)] text-[#F3EEE6]'
                  : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>
    </div>

    <div>
      <p className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#C5CDD8] mb-2">
        Usual campus windows
      </p>
      <div className="flex flex-wrap gap-2">
        {WINDOW_OPTIONS.map((win) => {
          const active = availabilityWindows.includes(win);
          return (
            <button
              key={win}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleWindow(win)}
              className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs transition-colors ${
                active
                  ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                  : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE]'
              }`}
            >
              {win}
            </button>
          );
        })}
      </div>
    </div>
  </section>
);
