import React from 'react';
import type { MbtiScenarioQuestion } from '@/data/mbtiQuestions';
import type { MbtiAnswerRecord } from '@/lib/demoStore';

const SPECTRUM_CHOICES = [
  { idx: 0, shortLabel: 'Strongly left', ariaLabel: 'Strongly fits left description' },
  { idx: 1, shortLabel: 'Lean left', ariaLabel: 'Leans toward left description' },
  { idx: 2, shortLabel: 'Both / middle', ariaLabel: 'Balanced between both behaviors' },
  { idx: 3, shortLabel: 'Lean right', ariaLabel: 'Leans toward right description' },
  { idx: 4, shortLabel: 'Strongly right', ariaLabel: 'Strongly fits right description' },
] as const;

interface MbtiQuestionCardProps {
  question: MbtiScenarioQuestion;
  globalNum: number;
  record?: MbtiAnswerRecord;
  onSelectAnswer: (answer: MbtiAnswerRecord) => void;
}

export const MbtiQuestionCard: React.FC<MbtiQuestionCardProps> = ({
  question,
  globalNum,
  record,
  onSelectAnswer,
}) => {
  const isDepends = Boolean(record?.isDepends);
  const dependsInputId = `depends-note-${question.id}`;

  return (
    <fieldset className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.52)] p-4 sm:p-5">
      <legend className="text-sm sm:text-base font-medium leading-snug text-[#F3EEE6] px-1">
        <span className="font-tech mr-2 text-xs text-[#7C8798]">
          {String(globalNum).padStart(2, '0')}
        </span>
        {question.prompt}
      </legend>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs sm:text-sm leading-relaxed">
        <div className="rounded-xl border border-[rgba(235,107,58,0.22)] bg-[rgba(235,107,58,0.06)] px-3.5 py-2.5 text-[#E3E7EE]">
          <span className="font-tech block text-[0.6rem] uppercase tracking-[0.12em] text-[#FFAD87] mb-0.5">
            One way
          </span>
          {question.leftBehavior}
        </div>
        <div className="rounded-xl border border-[rgba(52,209,191,0.22)] bg-[rgba(52,209,191,0.06)] px-3.5 py-2.5 text-[#E3E7EE]">
          <span className="font-tech block text-[0.6rem] uppercase tracking-[0.12em] text-[#6FB8B0] mb-0.5">
            The other way
          </span>
          {question.rightBehavior}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {SPECTRUM_CHOICES.map((opt) => {
            const inputId = `${question.id}-opt-${opt.idx}`;
            const checked = Boolean(record && !record.isDepends && record.choiceIndex === opt.idx);
            return (
              <div key={opt.idx}>
                <input
                  type="radio"
                  id={inputId}
                  name={`spectrum-${question.id}`}
                  checked={checked}
                  onChange={() =>
                    onSelectAnswer({
                      questionId: question.id,
                      dimension: question.dimension,
                      direction: question.direction,
                      choiceIndex: opt.idx,
                      isDepends: false,
                    })
                  }
                  className="sr-only-input"
                />
                <label
                  htmlFor={inputId}
                  aria-label={opt.ariaLabel}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    checked
                      ? 'border-[#F3EEE6] bg-[#F3EEE6] font-semibold text-[#07090F]'
                      : 'border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] text-[#C5CDD8] hover:border-[rgba(243,238,230,0.4)] hover:text-[#F3EEE6]'
                  }`}
                >
                  {opt.shortLabel}
                </label>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          aria-expanded={isDepends}
          onClick={() =>
            onSelectAnswer({
              questionId: question.id,
              dimension: question.dimension,
              direction: question.direction,
              choiceIndex: 2,
              isDepends: true,
              dependsNote: record?.dependsNote ?? '',
            })
          }
          className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            isDepends
              ? 'border-[#EAB47A] bg-[rgba(234,180,122,0.2)] text-[#F3EEE6]'
              : 'border-[rgba(234,180,122,0.28)] bg-transparent text-[#EAB47A] hover:border-[#EAB47A]'
          }`}
        >
          It depends
        </button>
      </div>

      {isDepends && (
        <div className="mt-3 rounded-xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.06)] p-3">
          <label
            htmlFor={dependsInputId}
            className="block font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#EAB47A] mb-1.5"
          >
            Depends on what? (saved as context — won’t skew a score)
          </label>
          <input
            id={dependsInputId}
            type="text"
            maxLength={180}
            placeholder="e.g. depends whether I already trust the group..."
            value={record?.dependsNote ?? ''}
            onChange={(e) =>
              onSelectAnswer({
                questionId: question.id,
                dimension: question.dimension,
                direction: question.direction,
                choiceIndex: 2,
                isDepends: true,
                dependsNote: e.target.value,
              })
            }
            className="w-full min-h-[42px] rounded-lg border border-[rgba(243,238,230,0.2)] bg-[rgba(7,9,15,0.8)] px-3 text-sm text-[#F3EEE6] placeholder:text-[#7C8798]"
          />
        </div>
      )}
    </fieldset>
  );
};
