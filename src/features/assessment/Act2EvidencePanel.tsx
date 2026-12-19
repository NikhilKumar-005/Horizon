import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { InsightTheme, StudentInsight, StudentStance } from '@/types/horizon';
import { requestConfirm } from '@/lib/confirmStore';
import { ThemeConstellation } from '@/features/assessment/ThemeConstellation';

interface Act2EvidencePanelProps {
  insights: StudentInsight[];
  stances: StudentStance[];
  coveredThemes: InsightTheme[];
  activeTheme?: InsightTheme;
  reducedMotion: boolean;
  onEditInsight: (id: string, nextInterpretation: string) => void;
  onRemoveInsight: (id: string) => void;
  onFlagNotRight: (insight: StudentInsight) => void;
  onEditStanceReasoning: (statementId: string, nextReasoning: string) => void;
  onRemoveStance: (statementId: string) => void;
}

export const Act2EvidencePanel: React.FC<Act2EvidencePanelProps> = ({
  insights,
  stances,
  coveredThemes,
  activeTheme,
  reducedMotion,
  onEditInsight,
  onRemoveInsight,
  onFlagNotRight,
  onEditStanceReasoning,
  onRemoveStance,
}) => {
  const [editingInsightId, setEditingInsightId] = useState<string | null>(null);
  const [insightDraft, setInsightDraft] = useState('');
  const [editingStanceId, setEditingStanceId] = useState<string | null>(null);
  const [stanceDraft, setStanceDraft] = useState('');

  const handleConfirmRemoveInsight = async (ins: StudentInsight) => {
    const ok = await requestConfirm({
      title: 'Remove this reflection note?',
      consequence: 'The matching engine will drop this note and its quote unless you mention it again.',
      confirmLabel: 'Remove note',
      cancelLabel: 'Keep note',
      tone: 'danger',
    });
    if (ok) onRemoveInsight(ins.id);
  };

  const handleConfirmRemoveStance = async (st: StudentStance) => {
    const ok = await requestConfirm({
      title: 'Remove this stance?',
      consequence: 'Your position and reasoning for this question won’t be used for matching.',
      confirmLabel: 'Remove stance',
      cancelLabel: 'Keep stance',
      tone: 'danger',
    });
    if (ok) onRemoveStance(st.statementId);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="font-tech text-[0.68rem] uppercase tracking-[0.16em] text-[#EAB47A]">
          What I’m Understanding
        </p>
        <h2 className="font-editorial mt-1 text-2xl text-[#F3EEE6]">
          Living evidence & constellation
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#A8B1BE]">
          Everything below comes directly from your own phrasing — edit, remove, or challenge
          anything that misses the mark.
        </p>
      </div>

      <ThemeConstellation
        coveredThemes={coveredThemes}
        insights={insights}
        activeTheme={activeTheme}
        reducedMotion={reducedMotion}
      />

      {/* Live Insight Evidence Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-tech text-[0.66rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
            Captured notes ({insights.length})
          </p>
        </div>

        {insights.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.45)] p-4 text-xs text-[#7C8798]">
            Reply to the Guide on the left — your own words will anchor your first reflection card
            right here.
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {insights.map((ins) => {
              const isEditing = editingInsightId === ins.id;
              return (
                <motion.article
                  key={ins.id}
                  layout={!reducedMotion}
                  initial={
                    reducedMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 12,
                          borderColor: 'rgba(235, 107, 58, 0.85)',
                          backgroundColor: 'rgba(235, 107, 58, 0.16)',
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    borderColor: ins.userConfirmed
                      ? 'rgba(52, 209, 191, 0.36)'
                      : 'rgba(243, 238, 230, 0.14)',
                    backgroundColor: 'rgba(7, 9, 15, 0.68)',
                  }}
                  transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-[rgba(52,209,191,0.34)] bg-[rgba(52,209,191,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#6FB8B0]">
                      {ins.theme}
                    </span>
                    <div className="flex items-center gap-2">
                      {ins.ruleId && (
                        <span className="font-tech text-[0.58rem] text-[#A8B1BE]">
                          {ins.ruleId}
                        </span>
                      )}
                      {ins.userConfirmed && (
                        <span className="font-tech text-[0.6rem] uppercase tracking-[0.12em] text-[#34D1BF]">
                          Confirmed by you
                        </span>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-2.5 space-y-2">
                      <input
                        type="text"
                        value={insightDraft}
                        onChange={(e) => setInsightDraft(e.target.value)}
                        aria-label="Edit reflection summary"
                        className="w-full min-h-[38px] rounded-lg border border-[rgba(52,209,191,0.45)] bg-[rgba(14,19,29,0.9)] px-3 text-xs text-[#F3EEE6]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (insightDraft.trim()) {
                              onEditInsight(ins.id, insightDraft.trim());
                            }
                            setEditingInsightId(null);
                          }}
                          className="min-h-[32px] rounded-full bg-[#34D1BF] px-3 text-[0.7rem] font-semibold text-[#07090F]"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingInsightId(null)}
                          className="min-h-[32px] rounded-full border border-[rgba(243,238,230,0.2)] px-3 text-[0.7rem] text-[#A8B1BE]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs font-medium leading-relaxed text-[#F3EEE6]">
                      {ins.interpretation}
                    </p>
                  )}

                  <p className="mt-2 border-l-2 border-[rgba(235,107,58,0.55)] pl-2.5 text-[0.73rem] italic leading-relaxed text-[#C5CDD8]">
                    “{ins.quote}”
                  </p>

                  {!isEditing && (
                    <div className="mt-3 flex flex-wrap gap-2 pt-2 border-t border-[rgba(243,238,230,0.08)]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingInsightId(ins.id);
                          setInsightDraft(ins.interpretation);
                        }}
                        className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#C5CDD8] hover:text-[#34D1BF]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleConfirmRemoveInsight(ins)}
                        className="font-tech text-[0.62rem] uppercase tracking-[0.1em] text-[#A8B1BE] hover:text-[#FF8552]"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => onFlagNotRight(ins)}
                        className="font-tech ml-auto text-[0.62rem] uppercase tracking-[0.08em] text-[#EAB47A] hover:underline"
                      >
                        That’s not quite right
                      </button>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Captured Stances section */}
      {stances.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-[rgba(243,238,230,0.1)]">
          <p className="font-tech text-[0.66rem] uppercase tracking-[0.14em] text-[#EAB47A]">
            Your stances ({stances.length})
          </p>
          {stances.map((st) => {
            const isEd = editingStanceId === st.statementId;
            return (
              <div
                key={st.statementId}
                className="rounded-2xl border border-[rgba(234,180,122,0.28)] bg-[rgba(7,9,15,0.65)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-[#F3EEE6]">“{st.statement}”</p>
                  <span className="shrink-0 rounded-full border border-[rgba(234,180,122,0.4)] px-2 py-0.5 font-tech text-[0.6rem] uppercase text-[#EAB47A]">
                    {st.position}
                  </span>
                </div>

                {isEd ? (
                  <div className="mt-2 space-y-2">
                    <input
                      type="text"
                      value={stanceDraft}
                      onChange={(e) => setStanceDraft(e.target.value)}
                      className="w-full min-h-[36px] rounded-lg border border-[rgba(234,180,122,0.45)] bg-[rgba(14,19,29,0.9)] px-3 text-xs text-[#F3EEE6]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (stanceDraft.trim()) onEditStanceReasoning(st.statementId, stanceDraft.trim());
                          setEditingStanceId(null);
                        }}
                        className="min-h-[30px] rounded-full bg-[#EAB47A] px-3 text-[0.68rem] font-semibold text-[#07090F]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStanceId(null)}
                        className="min-h-[30px] rounded-full border border-[rgba(243,238,230,0.2)] px-3 text-[0.68rem] text-[#A8B1BE]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-1.5 text-[0.72rem] italic text-[#C5CDD8]">“{st.reasoning}”</p>
                    <div className="mt-2.5 flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStanceId(st.statementId);
                          setStanceDraft(st.reasoning);
                        }}
                        className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#C5CDD8] hover:text-[#34D1BF]"
                      >
                        Edit reasoning
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleConfirmRemoveStance(st)}
                        className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#A8B1BE] hover:text-[#FF8552]"
                      >
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
