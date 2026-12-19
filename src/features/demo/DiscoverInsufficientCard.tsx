import React from 'react';
import { Link } from 'react-router-dom';

interface DiscoverInsufficientCardProps {
  displayName: string;
  answeredCount: number;
  gentleNotice?: string;
  missingPrompts: string[];
  onQuickCompleteSam: () => void;
}

export const DiscoverInsufficientCard: React.FC<DiscoverInsufficientCardProps> = ({
  displayName,
  answeredCount,
  gentleNotice,
  missingPrompts,
  onQuickCompleteSam,
}) => {
  return (
    <section
      aria-label="More reflections needed"
      className="rounded-3xl border border-[rgba(234,180,122,0.4)] bg-[rgba(14,19,29,0.9)] p-6 sm:p-8"
    >
      <p className="font-tech text-xs uppercase tracking-[0.15em] text-[#EAB47A]">
        Evidence Safeguard Triggered · No Guesswork
      </p>
      <h2 className="font-editorial mt-2 text-3xl text-[#F3EEE6]">
        We need to know you a little better
      </h2>
      <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-[#C5CDD8]">{gentleNotice}</p>

      <div className="mt-5 rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.65)] p-5">
        <p className="font-tech text-[0.7rem] uppercase tracking-[0.14em] text-[#A8B1BE]">
          Reflections still missing for {displayName} ({answeredCount} answered so far)
        </p>
        <ul className="mt-3 space-y-2 text-sm text-[#E3E7EE]">
          {missingPrompts.map((prompt) => (
            <li key={prompt} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#EAB47A] shrink-0" />
              <span>{prompt}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onQuickCompleteSam}
          className="min-h-[48px] rounded-full bg-[#34D1BF] px-6 py-3 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#72e6d8]"
        >
          Answer Sam’s missing reflections & unveil matches →
        </button>
        <Link
          to="/demo/onboarding"
          className="min-h-[48px] inline-flex items-center rounded-full border border-[rgba(243,238,230,0.22)] px-6 py-3 text-sm font-medium text-[#F3EEE6] no-underline hover:border-[#FF8552]"
        >
          Or open full 60s onboarding
        </Link>
      </div>
    </section>
  );
};
