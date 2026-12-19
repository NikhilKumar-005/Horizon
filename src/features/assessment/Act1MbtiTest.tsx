import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ACT1_BREATHER_LINES,
  MBTI_SCENARIO_QUESTIONS,
  scoreMbtiAssessment,
} from '@/data/mbtiQuestions';
import { MbtiIdentityFields } from '@/features/assessment/MbtiIdentityFields';
import { MbtiQuestionCard } from '@/features/assessment/MbtiQuestionCard';
import { MbtiSketchResults } from '@/features/assessment/MbtiSketchResults';
import { useDemoStore } from '@/lib/demoStore';

const QUESTIONS_PER_SCREEN = 5;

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
    window.requestAnimationFrame(() => pageHeadingRef.current?.focus());
  };

  const handleModeSwitch = (nextMode: 'quick' | 'full') => {
    if (nextMode === mode) return;
    setMbtiMode(nextMode);
    setShowResults(false);
    setValidationError(null);
    setScreenIndex(nextMode === 'full' && totalAnsweredCount >= 20 ? 4 : 0);
    focusTopHeading();
  };

  const handleGoDeeperFromResults = () => {
    setMbtiMode('full');
    setShowResults(false);
    setValidationError(null);
    setScreenIndex(4);
    focusTopHeading();
  };

  const handleAdvanceScreen = () => {
    if (currentSlice.some((q) => !answers[q.id])) {
      setValidationError(
        `Answer all ${QUESTIONS_PER_SCREEN} situations on this page (or choose "It depends") before continuing.`
      );
      return;
    }
    setValidationError(null);
    if (screenIndex + 1 < totalScreens) {
      setScreenIndex((prev) => prev + 1);
    } else {
      completeMbtiAct(computedProfile);
      setShowResults(true);
    }
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    focusTopHeading();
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
    return (
      <MbtiSketchResults
        mode={mode}
        computedProfile={computedProfile}
        disputedDimensions={disputedDimensions}
        headingRef={pageHeadingRef}
        reducedMotion={reducedMotion}
        onToggleDispute={toggleMbtiDispute}
        onReviewQuestions={handlePrevScreen}
        onGoDeeper={handleGoDeeperFromResults}
        onContinueAct2={handleContinueAct2}
      />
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
          <MbtiIdentityFields
            nameId={nameId}
            programId={programId}
            yearId={yearId}
            displayName={identityDraft.displayName}
            program={identityDraft.program}
            year={identityDraft.year}
            onChangeDisplayName={(displayName) => setIdentityDraft({ displayName })}
            onChangeProgram={(program) => setIdentityDraft({ program })}
            onChangeYear={(year) => setIdentityDraft({ year })}
          />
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
            {currentSlice.map((q, qIdx) => (
              <MbtiQuestionCard
                key={q.id}
                question={q}
                globalNum={screenIndex * QUESTIONS_PER_SCREEN + qIdx + 1}
                record={answers[q.id]}
                onSelectAnswer={(next) => {
                  setValidationError(null);
                  recordMbtiAnswer(next);
                }}
              />
            ))}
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
