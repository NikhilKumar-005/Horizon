import React from 'react';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import type { LookingForMode, StudentProfile } from '@/types/horizon';

const MODE_OPTIONS: { id: LookingForMode | 'all'; label: string }[] = [
  { id: 'all', label: 'All lenses' },
  { id: 'friend', label: 'Friend' },
  { id: 'study', label: 'Study partner' },
  { id: 'project', label: 'Project collaborator' },
  { id: 'conversation', label: 'Deep conversation' },
];

interface DiscoverHeaderCardProps {
  anchor: StudentProfile;
  confidenceTier?: 'Emerging' | 'Solid' | 'Strong';
  judgeMode: boolean;
  remainingSuns: number;
  discoveriesUsed: number;
  isLocked: boolean;
  scanning: boolean;
  insufficientEvidence?: boolean;
  selectedMode: LookingForMode | 'all';
  onInspectStudent: (id: string) => void;
  onTriggerDiscovery: (nextMode: LookingForMode | 'all') => void;
}

export const DiscoverHeaderCard: React.FC<DiscoverHeaderCardProps> = ({
  anchor,
  confidenceTier,
  judgeMode,
  remainingSuns,
  discoveriesUsed,
  isLocked,
  scanning,
  insufficientEvidence,
  selectedMode,
  onInspectStudent,
  onTriggerDiscovery,
}) => {
  return (
    <section
      aria-label="Discovery controls"
      className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.84)] backdrop-blur-md p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <OrbAvatar signature={anchor.orbSignature} size={58} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
                {anchor.displayName}’s Horizon
              </h1>
              {confidenceTier && (
                <span className="rounded-full border border-[rgba(52,209,191,0.35)] bg-[rgba(52,209,191,0.1)] px-3 py-0.5 font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                  Evidence: {confidenceTier}
                </span>
              )}
              {judgeMode && (
                <button
                  type="button"
                  onClick={() => onInspectStudent(anchor.id)}
                  className="rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-3 py-1 font-tech text-[0.64rem] uppercase tracking-[0.1em] text-[#EAB47A] hover:bg-[rgba(234,180,122,0.2)]"
                >
                  See how {anchor.displayName} answered
                </button>
              )}
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#C5CDD8]">
              {anchor.program} · {anchor.year} · <span className="font-tech">{anchor.mbti}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.68)] px-4 py-3">
          <div className="flex items-center gap-2.5" aria-label={`${remainingSuns} of 2 discoveries left`}>
            {[0, 1].map((idx) => {
              const active = idx < remainingSuns;
              return (
                <svg key={idx} aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
                  <line
                    x1="2"
                    y1="17"
                    x2="22"
                    y2="17"
                    stroke="rgba(243,238,230,0.3)"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="12"
                    cy={active ? '11' : '18.5'}
                    r="4.8"
                    fill={active ? '#EB6B3A' : 'rgba(124,135,152,0.3)'}
                  />
                </svg>
              );
            })}
            <div>
              <p className="font-tech text-[0.68rem] uppercase tracking-[0.12em] text-[#F3EEE6]">
                {remainingSuns} of 2 suns left
              </p>
              <p className="text-[0.72rem] text-[#7C8798]">Intended yearly cap</p>
            </div>
          </div>

          {isLocked ? (
            <span className="inline-flex min-h-[36px] items-center rounded-full border border-[rgba(234,180,122,0.38)] bg-[rgba(234,180,122,0.1)] px-3.5 py-1 font-tech text-[0.68rem] uppercase tracking-[0.12em] text-[#EAB47A]">
              Cycle complete · Locked
            </span>
          ) : (
            !insufficientEvidence && (
              <button
                type="button"
                disabled={scanning}
                onClick={() => onTriggerDiscovery(selectedMode)}
                className="min-h-[42px] rounded-full bg-[#F3EEE6] px-4 py-2 text-xs font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-60"
              >
                {discoveriesUsed === 0 ? 'Reveal my 3 matches' : 'Use 2nd discovery sun'}
              </button>
            )
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[rgba(243,238,230,0.08)] pt-4">
        <span className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#7C8798] mr-1">
          Connection lens:
        </span>
        {MODE_OPTIONS.map((opt) => {
          const active = selectedMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              disabled={isLocked && !active}
              onClick={() => onTriggerDiscovery(opt.id)}
              className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs transition-colors ${
                active
                  ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6]'
                  : 'border-[rgba(243,238,230,0.14)] bg-transparent text-[#A8B1BE] hover:text-[#F3EEE6] disabled:opacity-45'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </section>
  );
};
