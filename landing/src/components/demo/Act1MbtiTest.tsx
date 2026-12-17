import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ACT1_BREATHER_LINES,
  DIMENSION_LABELS,
  MBTI_SCENARIO_QUESTIONS,
  scoreMbtiAssessment,
} from '../../data/mbtiQuestions';
import type { MbtiDimension } from '../../engine/types';
import { useDemoStore } from '../../store/demoStore';

const QUESTIONS_PER_SCREEN = 5;

const SPECTRUM_CHOICES = [
  { idx: 0, shortLabel: 'Strongly left', ariaLabel: 'Strongly fits left description' },
  { idx: 1, shortLabel: 'Lean left', ariaLabel: 'Leans toward left description' },
  { idx: 2, shortLabel: 'Both / middle', ariaLabel: 'Balanced between both behaviors' },
  { idx: 3, shortLabel: 'Lean right', ariaLabel: 'Leans toward right description' },
  { idx: 4, shortLabel: 'Strongly right', ariaLabel: 'Strongly fits right description' },
] as const;

interface Act1MbtiTestProps {
  reducedMotion: boolean;
  onProgressFractionChange?: (fraction: number) => void;
  onProceedToAct2: () => void;
}

export const Act1MbtiTest: React.FC<Act1MbtiTestProps> = ({
  reducedMotion,
  onProgressFractionChange,
  onProceedToAct2,
}) => {
  const mode = useDemoStore((s) => s.assessment.mbti.mode);
  const answers = useDemoStore((s) => s.assessment.mbti.answers);
  const disputedDimensions = useDemoStore((s) => s.assessment.mbti.disputedDimensions);
  const completed = useDemoStore((s) => s.assessment.mbti.completed);
  const identityDraft = useDemoStore((s) => s.assessment.identityDraft);

  const setIdentityDraft = useDemoStore((s) => s.setIdentityDraft);
  const setMbtiMode = useDemoStore((s) => s.setMbtiMode);
  const recordMbtiAnswer = useDemoStore((s) => s.recordMbtiAnswer);
  const toggleMbtiDispute = useDemoStore((s) => s.toggleMbtiDispute);
  const completeMbtiAct = useDemoStore((s) => s.completeMbtiAct);

  const activeQuestions = useMemo(
    () => (mode === 'quick' ? MBTI_SCENARIO_QUESTIONS.slice(0, 20) : MBTI_SCENARIO_QUESTIONS),
    [mode]
  );

  const totalScreens = Math.ceil(activeQuestions.length / QUESTIONS_PER_SCREEN);
  const [screenIndex, setScreenIndex] = useState(0);
  const [showResults, setShowResults] = useState(completed);
  const [validationError, setValidationError] = useState<string | null>(null);

  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const nameId = useId();
  const programId = useId();
  const yearId = useId();

  // Keep screen index bounded if mode switches cleanly
  useEffect(() => {
    if (screenIndex >= totalScreens) {
      setScreenIndex(Math.max(0, totalScreens - 1));
    }
  }, [screenIndex, totalScreens]);

  // Update horizon sun fraction within Act 1
  useEffect(() => {
    if (!onProgressFractionChange) return;
    if (showResults) {
      onProgressFractionChange(1);
    } else {
      onProgressFractionChange((screenIndex + 1) / (totalScreens + 1));
    }
  }, [screenIndex, totalScreens, showResults, onProgressFractionChange]);

  const currentSlice = activeQuestions.slice(
    screenIndex * QUESTIONS_PER_SCREEN,
    (screenIndex + 1) * QUESTIONS_PER_SCREEN
  );

  const answeredInSliceCount = currentSlice.filter((q) => Boolean(answers[q.id])).length;
  const totalAnsweredCount = activeQuestions.filter((q) => Boolean(answers[q.id])).length;

  const computedProfile = useMemo(
    () => scoreMbtiAssessment(answers, disputedDimensions, mode, activeQuestions),
    [answers, disputedDimensions, mode, activeQuestions]
  );

  const focusTopHeading = () => {
    window.requestAnimationFrame(() => {
      pageHeadingRef.current?.focus();
    });
  };

  const handleModeSwitch = (nextMode: 'quick' | 'full') => {
    if (nextMode === mode) return;
    setMbtiMode(nextMode);
    setShowResults(false);
    setValidationError(null);
    if (nextMode === 'full' && totalAnsweredCount >= 20) {
      // Jump seamlessly to screen 5 (question 21) keeping first 20 answers intact
      setScreenIndex(4);
    } else {
      setScreenIndex(0);
    }
    focusTopHeading();
  };

  const handleGoDeeperFromResults = () => {
    setMbtiMode('full');
    setShowResults(false);
    setValidationError(null);
    setScreenIndex(4); // Question 21..25
    focusTopHeading();
  };

  const handleAdvanceScreen = () => {
    const missing = currentSlice.filter((q) => !answers[q.id]);
    if (missing.length > 0) {
      setValidationError(
        `Answer all ${QUESTIONS_PER_SCREEN} situations on this page (or choose "It depends") before continuing.`
      );
      return;
    }
    setValidationError(null);

    if (screenIndex + 1 < totalScreens) {
      setScreenIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      focusTopHeading();
    } else {
      completeMbtiAct(computedProfile);
      setShowResults(true);
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      focusTopHeading();
    }
  };

  const handlePrevScreen = () => {
    setValidationError(null);
    if (showResults) {
      setShowResults(false);
      setScreenIndex(totalScreens - 1);
      focusTopHeading();
      return;
    }
    if (screenIndex > 0) {
      setScreenIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      focusTopHeading();
    }
  };

  const handleContinueAct2 = () => {
    completeMbtiAct(computedProfile);
    onProceedToAct2();
  };

  if (showResults) {
    const orderedDims: MbtiDimension[] = ['EI', 'SN', 'TF', 'JP'];
    return (
      <section aria-labelledby="act1-results-heading" className="space-y-6">
        <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.9)] p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)]">
          <p className="font-tech text-[0.7rem] uppercase tracking-[0.16em] text-[#34D1BF]">
            Act 1 Complete · Rough Sketch ({mode === 'quick' ? 'Quick 20' : 'Full 40'})
          </p>

          <h1
            id="act1-results-heading"
            ref={pageHeadingRef}
            tabIndex={-1}
            className="font-editorial mt-2 text-3xl sm:text-4xl text-[#F3EEE6] focus:outline-none"
          >
            Here is your starting sketch
          </h1>

          {/* Soft 4-letter label + honest disclaimer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(235,107,58,0.28)] bg-[rgba(235,107,58,0.08)] px-4 py-3.5">
            <p className="text-sm text-[#E3E7EE]">
              Tests like this are a rough sketch.{' '}
              <strong className="font-medium text-[#F3EEE6]">
                The next part is where you correct it.
              </strong>
            </p>
            <span className="rounded-full border border-[rgba(243,238,230,0.18)] bg-[rgba(7,9,15,0.65)] px-3 py-1 font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
              Soft letters: {computedProfile.softLetters}
            </span>
          </div>

          {/* Four animated spectrum bars + clarity + "Does this feel like you?" */}
          <div className="mt-7 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl text-[#F3EEE6]">
                Does this feel like you?
              </h2>
              <p className="font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#7C8798]">
                Mark “Not quite” anywhere the sketch missed
              </p>
            </div>

            {orderedDims.map((dim) => {
              const res = computedProfile.dims[dim];
              const meta = DIMENSION_LABELS[dim];
              const disputed = disputedDimensions.includes(dim);

              // Map lean (-1..+1) onto center-anchored bar (0..50% width left or right)
              const absPct = Math.round(Math.min(1, Math.abs(res.lean)) * 48);
              const towardRight = res.lean >= 0;

              const dominantWord =
                res.pole === 'X'
                  ? 'Balanced across both'
                  : res.pole === meta.leftPole
                    ? meta.leftName.split(' ')[0]
                    : meta.rightName.split(' ')[0];

              return (
                <div
                  key={dim}
                  className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                    disputed
                      ? 'border-[rgba(235,107,58,0.5)] bg-[rgba(235,107,58,0.08)]'
                      : 'border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.55)]'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
                        {meta.title}
                      </p>
                      <p className="mt-1 text-base font-medium text-[#F3EEE6]">
                        {res.clarity} lean ·{' '}
                        <span className="text-[#34D1BF]">{dominantWord}</span>
                      </p>
                    </div>

                    {/* Feels right / Not quite toggle */}
                    <div className="flex items-center gap-2 shrink-0" role="group" aria-label={`Confirm ${meta.title}`}>
                      <button
                        type="button"
                        aria-pressed={!disputed}
                        onClick={() => {
                          if (disputed) toggleMbtiDispute(dim);
                        }}
                        className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                          !disputed
                            ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.16)] text-[#F3EEE6]'
                            : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                        }`}
                      >
                        Feels right
                      </button>
                      <button
                        type="button"
                        aria-pressed={disputed}
                        onClick={() => {
                          if (!disputed) toggleMbtiDispute(dim);
                        }}
                        className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                          disputed
                            ? 'border-[#FF8552] bg-[rgba(235,107,58,0.22)] text-[#F3EEE6]'
                            : 'border-[rgba(243,238,230,0.16)] text-[#A8B1BE] hover:text-[#F3EEE6]'
                        }`}
                      >
                        Not quite
                      </button>
                    </div>
                  </div>

                  {/* Horizontal spectrum bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-[#C5CDD8] mb-1.5">
                      <span>{meta.leftName}</span>
                      <span>{meta.rightName}</span>
                    </div>
                    <div
                      className="relative h-3 rounded-full bg-[rgba(243,238,230,0.08)] overflow-hidden"
                      aria-hidden="true"
                    >
                      {/* Center balanced marker */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[rgba(243,238,230,0.3)] z-10" />

                      <motion.div
                        initial={reducedMotion ? false : { width: 0 }}
                        animate={{ width: `${Math.max(4, absPct)}%` }}
                        transition={{ duration: reducedMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute top-0 bottom-0 rounded-full"
                        style={{
                          left: towardRight ? '50%' : undefined,
                          right: !towardRight ? '50%' : undefined,
                          background: towardRight
                            ? 'linear-gradient(90deg, #EAB47A, #34D1BF)'
                            : 'linear-gradient(270deg, #EAB47A, #EB6B3A)',
                        }}
                      />
                    </div>
                  </div>

                  {disputed && (
                    <p className="mt-2.5 text-xs text-[#FFAD87]">
                      Flagged — the Guide will ask gently about what fits better day to day in Act 2.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Captured "It depends" nuances */}
          {computedProfile.contextNotes.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.62)] p-4 sm:p-5">
              <p className="font-tech text-[0.68rem] uppercase tracking-[0.14em] text-[#EAB47A]">
                Context notes carried into Act 2 ({computedProfile.contextNotes.length})
              </p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#C5CDD8]">
                {computedProfile.contextNotes.map((cn) => (
                  <li key={cn.questionId} className="border-l-2 border-[#EAB47A] pl-3">
                    <span className="text-[#7C8798]">{cn.prompt}</span>
                    <br />
                    <span className="text-[#F3EEE6]">“{cn.note}”</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions footer: Edit answers / Go deeper / Proceed to Guide */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(243,238,230,0.1)] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePrevScreen}
                className="min-h-[46px] rounded-full border border-[rgba(243,238,230,0.2)] px-5 py-2 text-sm text-[#C5CDD8] hover:text-[#F3EEE6]"
              >
                ← Review questions
              </button>

              {mode === 'quick' && (
                <button
                  type="button"
                  onClick={handleGoDeeperFromResults}
                  className="min-h-[46px] rounded-full border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.08)] px-5 py-2 text-sm font-medium text-[#34D1BF] transition-colors hover:bg-[rgba(52,209,191,0.18)]"
                >
                  Go deeper (add 20 more · ~4 min)
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleContinueAct2}
              className="min-h-[48px] rounded-full bg-[#EB6B3A] px-7 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
            >
              Continue to the Guide (Act 2) →
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="act1-quiz-heading" className="space-y-6">
      <div className="rounded-3xl border border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.9)] p-5 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)]">
        {/* Top bar: Honest label + Quick/Full switcher */}
        <div className="flex flex-col gap-4 border-b border-[rgba(243,238,230,0.1)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-tech text-[0.7rem] uppercase tracking-[0.16em] text-[#EB6B3A]">
              Act 1 · An MBTI-Style Tendencies Test (Not Official MBTI)
            </p>
            <h1
              id="act1-quiz-heading"
              ref={pageHeadingRef}
              tabIndex={-1}
              className="font-editorial mt-1.5 text-3xl sm:text-4xl text-[#F3EEE6] focus:outline-none"
            >
              Everyday situations, page {screenIndex + 1} of {totalScreens}
            </h1>
          </div>

          <div
            role="group"
            aria-label="Test length mode"
            className="inline-flex rounded-full border border-[rgba(243,238,230,0.16)] bg-[rgba(7,9,15,0.65)] p-1 self-start"
          >
            <button
              type="button"
              aria-pressed={mode === 'quick'}
              onClick={() => handleModeSwitch('quick')}
              className={`min-h-[38px] rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                mode === 'quick'
                  ? 'bg-[#F3EEE6] text-[#07090F]'
                  : 'text-[#A8B1BE] hover:text-[#F3EEE6]'
              }`}
            >
              Quick (20 · ~3 min)
            </button>
            <button
              type="button"
              aria-pressed={mode === 'full'}
              onClick={() => handleModeSwitch('full')}
              className={`min-h-[38px] rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                mode === 'full'
                  ? 'bg-[#34D1BF] text-[#07090F]'
                  : 'text-[#A8B1BE] hover:text-[#F3EEE6]'
              }`}
            >
              Full (40 · ~7 min)
            </button>
          </div>
        </div>

        {/* Minimal campus context on first page (NO gender, NO photo) */}
        {screenIndex === 0 && (
          <div className="mt-5 grid gap-3 rounded-2xl border border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.5)] p-4 sm:grid-cols-3">
            <div>
              <label htmlFor={nameId} className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE] mb-1">
                First name / nickname
              </label>
              <input
                id={nameId}
                type="text"
                value={identityDraft.displayName}
                onChange={(e) => setIdentityDraft({ displayName: e.target.value })}
                className="w-full min-h-[40px] rounded-lg border border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] px-3 text-sm text-[#F3EEE6]"
              />
            </div>
            <div>
              <label htmlFor={programId} className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE] mb-1">
                Program or interest area
              </label>
              <input
                id={programId}
                type="text"
                value={identityDraft.program}
                onChange={(e) => setIdentityDraft({ program: e.target.value })}
                className="w-full min-h-[40px] rounded-lg border border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] px-3 text-sm text-[#F3EEE6]"
              />
            </div>
            <div>
              <label htmlFor={yearId} className="block font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#A8B1BE] mb-1">
                Year
              </label>
              <select
                id={yearId}
                value={identityDraft.year}
                onChange={(e) => setIdentityDraft({ year: e.target.value })}
                className="w-full min-h-[40px] rounded-lg border border-[rgba(243,238,230,0.18)] bg-[rgba(14,19,29,0.85)] px-3 text-sm text-[#F3EEE6]"
              >
                <option value="1st year">1st year</option>
                <option value="2nd year">2nd year</option>
                <option value="3rd year">3rd year</option>
                <option value="4th year">4th year</option>
                <option value="Graduate">Graduate</option>
              </select>
            </div>
          </div>
        )}

        {/* Breather line between pages */}
        <p className="mt-5 rounded-xl border-l-2 border-[#EAB47A] bg-[rgba(234,180,122,0.06)] px-4 py-2.5 text-sm italic text-[#EAB47A]">
          {ACT1_BREATHER_LINES[screenIndex] ?? ACT1_BREATHER_LINES[0]}
        </p>

        {/* Paged 5-question list */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${mode}-${screenIndex}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 space-y-5"
          >
            {currentSlice.map((q, qIdx) => {
              const globalNum = screenIndex * QUESTIONS_PER_SCREEN + qIdx + 1;
              const rec = answers[q.id];
              const isDepends = Boolean(rec?.isDepends);
              const dependsInputId = `depends-note-${q.id}`;

              return (
                <fieldset
                  key={q.id}
                  className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.52)] p-4 sm:p-5"
                >
                  <legend className="text-sm sm:text-base font-medium leading-snug text-[#F3EEE6] px-1">
                    <span className="font-tech mr-2 text-xs text-[#7C8798]">
                      {String(globalNum).padStart(2, '0')}
                    </span>
                    {q.prompt}
                  </legend>

                  {/* Two concrete behaviors */}
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs sm:text-sm leading-relaxed">
                    <div className="rounded-xl border border-[rgba(235,107,58,0.22)] bg-[rgba(235,107,58,0.06)] px-3.5 py-2.5 text-[#E3E7EE]">
                      <span className="font-tech block text-[0.6rem] uppercase tracking-[0.12em] text-[#FFAD87] mb-0.5">
                        One way
                      </span>
                      {q.leftBehavior}
                    </div>
                    <div className="rounded-xl border border-[rgba(52,209,191,0.22)] bg-[rgba(52,209,191,0.06)] px-3.5 py-2.5 text-[#E3E7EE]">
                      <span className="font-tech block text-[0.6rem] uppercase tracking-[0.12em] text-[#6FB8B0] mb-0.5">
                        The other way
                      </span>
                      {q.rightBehavior}
                    </div>
                  </div>

                  {/* 5-point spectrum + "It depends" */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      {SPECTRUM_CHOICES.map((opt) => {
                        const inputId = `${q.id}-opt-${opt.idx}`;
                        const checked = Boolean(rec && !rec.isDepends && rec.choiceIndex === opt.idx);
                        return (
                          <div key={opt.idx}>
                            <input
                              type="radio"
                              id={inputId}
                              name={`spectrum-${q.id}`}
                              checked={checked}
                              onChange={() => {
                                setValidationError(null);
                                recordMbtiAnswer({
                                  questionId: q.id,
                                  dimension: q.dimension,
                                  direction: q.direction,
                                  choiceIndex: opt.idx,
                                  isDepends: false,
                                });
                              }}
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
                      onClick={() => {
                        setValidationError(null);
                        recordMbtiAnswer({
                          questionId: q.id,
                          dimension: q.dimension,
                          direction: q.direction,
                          choiceIndex: 2,
                          isDepends: true,
                          dependsNote: rec?.dependsNote ?? '',
                        });
                      }}
                      className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        isDepends
                          ? 'border-[#EAB47A] bg-[rgba(234,180,122,0.2)] text-[#F3EEE6]'
                          : 'border-[rgba(234,180,122,0.28)] bg-transparent text-[#EAB47A] hover:border-[#EAB47A]'
                      }`}
                    >
                      It depends
                    </button>
                  </div>

                  {/* Expandable one-line "depends on what?" note */}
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
                        value={rec?.dependsNote ?? ''}
                        onChange={(e) =>
                          recordMbtiAnswer({
                            questionId: q.id,
                            dimension: q.dimension,
                            direction: q.direction,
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
            })}
          </motion.div>
        </AnimatePresence>

        {validationError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[rgba(255,133,82,0.45)] bg-[rgba(235,107,58,0.12)] px-4 py-3 text-sm text-[#FFAD87]"
          >
            {validationError}
          </div>
        )}

        {/* Pagination footer */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(243,238,230,0.1)] pt-5">
          <div className="flex items-center gap-3">
            {screenIndex > 0 && (
              <button
                type="button"
                onClick={handlePrevScreen}
                className="min-h-[46px] rounded-full border border-[rgba(243,238,230,0.2)] px-5 py-2 text-sm text-[#C5CDD8] hover:text-[#F3EEE6]"
              >
                ← Previous 5
              </button>
            )}
            <span className="font-tech text-xs text-[#7C8798]">
              {answeredInSliceCount} / {QUESTIONS_PER_SCREEN} on page · {totalAnsweredCount} / {activeQuestions.length} total
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdvanceScreen}
            className="min-h-[46px] rounded-full bg-[#F3EEE6] px-6 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
          >
            {screenIndex + 1 < totalScreens ? 'Next 5 situations →' : 'See my tendencies sketch →'}
          </button>
        </div>
      </div>
    </section>
  );
};
