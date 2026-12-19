import React from 'react';
import { motion } from 'framer-motion';
import { InlineStanceCard } from '@/features/assessment/InlineStanceCard';
import type { GuideMessage } from '@/lib/demoStore';
import type { StancePosition, StudentStance } from '@/types/horizon';

interface GuideTranscriptListProps {
  messages: GuideMessage[];
  stances: StudentStance[];
  thinking: boolean;
  autofilling: boolean;
  crisisTriggered: boolean;
  reducedMotion: boolean;
  threadEndRef: React.RefObject<HTMLDivElement>;
  onSaveStance: (
    statementId: string,
    statement: string,
    position: StancePosition,
    reasoning: string
  ) => void;
}

export const GuideTranscriptList: React.FC<GuideTranscriptListProps> = ({
  messages,
  stances,
  thinking,
  autofilling,
  crisisTriggered,
  reducedMotion,
  threadEndRef,
  onSaveStance,
}) => {
  return (
    <div
      aria-live="polite"
      className="mt-4 space-y-4 max-h-[360px] sm:max-h-[410px] overflow-y-auto pr-1.5"
    >
      {messages.map((m) => {
        if (m.sender === 'stance' && m.stanceCard) {
          const existing = stances.find((s) => s.statementId === m.stanceCard!.statementId);
          return (
            <InlineStanceCard
              key={m.id}
              stance={{
                statementId: m.stanceCard.statementId,
                statement: m.stanceCard.statement,
              }}
              existingAnswer={existing}
              disabled={thinking || autofilling || crisisTriggered}
              reducedMotion={reducedMotion}
              onSaveStance={(pos, reason) =>
                onSaveStance(m.stanceCard!.statementId, m.stanceCard!.statement, pos, reason)
              }
            />
          );
        }

        const isGuide = m.sender === 'guide';
        return (
          <motion.div
            key={m.id}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            className={`flex ${isGuide ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                isGuide
                  ? 'border border-[rgba(52,209,191,0.22)] bg-[rgba(7,9,15,0.75)] text-[#F3EEE6]'
                  : 'border border-[rgba(235,107,58,0.34)] bg-[rgba(235,107,58,0.12)] text-[#F3EEE6]'
              }`}
            >
              <p className="font-tech mb-1 text-[0.6rem] uppercase tracking-[0.12em] text-[#7C8798]">
                {isGuide ? 'The Guide' : 'You'} · {m.timestamp}
              </p>
              <p className="whitespace-pre-wrap">{m.text}</p>
            </div>
          </motion.div>
        );
      })}

      {thinking && (
        <div className="flex justify-start" role="status" aria-label="The Guide is reflecting">
          <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[rgba(52,209,191,0.22)] bg-[rgba(7,9,15,0.75)] px-4 py-3">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={reducedMotion ? undefined : { y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  delay: dot * 0.18,
                  ease: 'easeInOut',
                }}
                className="h-2 w-2 rounded-full bg-[#34D1BF]"
              />
            ))}
          </div>
        </div>
      )}

      <div ref={threadEndRef} />
    </div>
  );
};
