import React from 'react';
import { Link } from 'react-router-dom';

interface ServiceWakingNoticeProps {
  title?: string;
  body?: string;
  onRetry?: () => void;
  retrying?: boolean;
  compact?: boolean;
}

export const ServiceWakingNotice: React.FC<ServiceWakingNoticeProps> = ({
  title = 'Analysis service is waking up',
  body = 'Custom profiles and live text updates run through our Python signal engine, which can take a moment to warm up. Your answers are still safe here — retry now or explore our six precomputed students immediately.',
  onRetry,
  retrying = false,
  compact = false,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-3xl border border-[rgba(235,107,58,0.42)] bg-[rgba(14,19,29,0.9)] ${
        compact ? 'p-4 sm:p-5' : 'mx-auto max-w-[680px] p-6 sm:p-8'
      } shadow-[0_18px_50px_-22px_rgba(0,0,0,0.75)]`}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF8552] animate-pulse"
        />
        <p className="font-tech text-[0.65rem] uppercase tracking-[0.16em] text-[#EAB47A]">
          Python Signal Engine · Waking Up
        </p>
      </div>

      <h2
        className={`font-editorial mt-2 text-[#F3EEE6] ${
          compact ? 'text-xl' : 'text-2xl sm:text-3xl'
        }`}
      >
        {title}
      </h2>

      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#C5CDD8]">{body}</p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {onRetry && (
          <button
            type="button"
            disabled={retrying}
            onClick={onRetry}
            className="min-h-[42px] rounded-full bg-[#F3EEE6] px-5 py-2 text-xs sm:text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552] disabled:opacity-60"
          >
            {retrying ? 'Reconnecting…' : 'Retry live analysis'}
          </button>
        )}
        <Link
          to="/demo"
          className="min-h-[42px] inline-flex items-center rounded-full border border-[rgba(52,209,191,0.42)] px-5 py-2 text-xs sm:text-sm font-medium text-[#6BE5D7] no-underline hover:bg-[rgba(52,209,191,0.12)]"
        >
          Try the 6 precomputed personas →
        </Link>
      </div>
    </div>
  );
};
