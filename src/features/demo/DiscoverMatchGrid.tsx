import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { EvidenceChip } from '@/components/ui/EvidenceChip';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import type { MatchArchetype, RankedMatchResult, StudentProfile } from '@/types/horizon';

const ARCHETYPE_LABELS: Record<MatchArchetype, { badge: string; accentClass: string }> = {
  shared_ground: {
    badge: 'Shared Ground Lead',
    accentClass: 'border-[rgba(235,107,58,0.45)] bg-[rgba(235,107,58,0.12)] text-[#FFAD87]',
  },
  complementary: {
    badge: 'Complementary Dynamics Lead',
    accentClass: 'border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.12)] text-[#6FB8B0]',
  },
  practical: {
    badge: 'Practical Fit Lead',
    accentClass: 'border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.12)] text-[#EAB47A]',
  },
};

interface DiscoverMatchGridProps {
  anchor: StudentProfile;
  evaluatedCount: number;
  matches: RankedMatchResult[];
  judgeMode: boolean;
  reducedMotion: boolean;
  onInspectStudent: (id: string) => void;
}

export const DiscoverMatchGrid: React.FC<DiscoverMatchGridProps> = ({
  anchor,
  evaluatedCount,
  matches,
  judgeMode,
  reducedMotion,
  onInspectStudent,
}) => {
  return (
    <section aria-label="Your three matches" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
          Three minds surfaced from {evaluatedCount} peers
        </h2>
        <p className="font-tech text-[0.7rem] uppercase tracking-[0.12em] text-[#A8B1BE]">
          Ordered internally · Zero percentages displayed
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {matches.map((match, idx) => {
          const { candidate, card } = match;
          const archMeta = ARCHETYPE_LABELS[card.leadArchetype];
          const candidateEvidencePool =
            card.leadArchetype === 'complementary'
              ? [
                  ...card.complementaryDynamics,
                  ...card.alignedPerspectives,
                  ...card.sharedGround,
                  ...card.practicalReadiness,
                ]
              : card.leadArchetype === 'practical'
                ? [
                    ...card.practicalReadiness,
                    ...card.complementaryDynamics,
                    ...card.alignedPerspectives,
                    ...card.sharedGround,
                  ]
                : [
                    ...card.sharedGround,
                    ...card.alignedPerspectives,
                    ...card.complementaryDynamics,
                    ...card.practicalReadiness,
                  ];
          const leadProof =
            candidateEvidencePool.find((item) => item.claim === card.whyMightConnect) ??
            candidateEvidencePool[0];
          const highlightItems = candidateEvidencePool
            .filter((item) => item.claim !== card.whyMightConnect)
            .slice(0, 2);

          return (
            <motion.article
              key={candidate.id}
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.65,
                delay: reducedMotion ? 0 : idx * 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between rounded-3xl border border-[rgba(243,238,230,0.16)] bg-[linear-gradient(170deg,rgba(19,25,36,0.92),rgba(7,9,15,0.95))] p-6 shadow-[0_22px_55px_-26px_rgba(0,0,0,0.85)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <OrbAvatar
                    signature={anchor.orbSignature}
                    secondarySignature={candidate.orbSignature}
                    size={58}
                  />
                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`rounded-full border px-3 py-1 font-tech text-[0.62rem] uppercase tracking-[0.1em] ${archMeta.accentClass}`}
                    >
                      {archMeta.badge}
                    </span>
                    <span className="font-tech text-[0.64rem] text-[#A8B1BE]">
                      Signal: {card.evidenceTierLabel}
                    </span>
                  </div>
                </div>

                <h3 className="font-editorial mt-4 text-3xl text-[#F3EEE6]">
                  {candidate.displayName}
                </h3>
                <p className="font-tech mt-1 text-xs text-[#34D1BF]">
                  {candidate.program} · {candidate.year}
                </p>

                <p className="mt-4 text-sm font-medium leading-relaxed text-[#F3EEE6]">
                  {card.whyMightConnect}
                </p>
                {leadProof && (
                  <EvidenceChip
                    fromAnswers={leadProof.fromAnswers}
                    candidateName={candidate.displayName}
                    anchorName={anchor.displayName}
                  />
                )}

                {highlightItems.length > 0 && (
                  <div className="mt-4 space-y-3 border-t border-[rgba(243,238,230,0.1)] pt-4">
                    {highlightItems.map((item) => (
                      <div key={item.id}>
                        <p className="text-xs leading-relaxed text-[#C5CDD8]">{item.claim}</p>
                        <EvidenceChip
                          fromAnswers={item.fromAnswers}
                          candidateName={candidate.displayName}
                          anchorName={anchor.displayName}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[rgba(243,238,230,0.1)] flex flex-col gap-2.5">
                <Link
                  to={`/demo/match/${candidate.id}`}
                  className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#F3EEE6] px-5 py-2.5 text-sm font-semibold text-[#07090F] no-underline transition-colors hover:bg-[#FF8552]"
                >
                  <span>Open match</span>
                  <span aria-hidden="true">→</span>
                </Link>
                {judgeMode && (
                  <button
                    type="button"
                    onClick={() => onInspectStudent(candidate.id)}
                    className="w-full min-h-[40px] rounded-full border border-[rgba(52,209,191,0.38)] bg-[rgba(52,209,191,0.08)] px-4 py-2 text-xs font-medium text-[#6BE5D7] transition-colors hover:bg-[rgba(52,209,191,0.18)]"
                  >
                    See how {candidate.displayName} answered
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};
