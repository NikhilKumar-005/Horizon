import React from 'react';

interface DiscoverLockedBannerProps {
  onResetDiscoveries: () => void;
}

export const DiscoverLockedBanner: React.FC<DiscoverLockedBannerProps> = ({
  onResetDiscoveries,
}) => {
  return (
    <section
      aria-label="Annual discovery limit reached"
      className="rounded-3xl border border-[rgba(234,180,122,0.38)] bg-[linear-gradient(135deg,rgba(234,180,122,0.1),rgba(14,19,29,0.92))] p-6 sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-[40rem]">
          <p className="font-tech text-[0.7rem] uppercase tracking-[0.15em] text-[#EAB47A]">
            Intended Platform Rule · Both Discoveries Used
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl sm:text-3xl text-[#F3EEE6]">
            Your next discovery opens in 12 months
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C5CDD8]">
            In the real HORIZON, limiting students to two discovery cycles per year prevents
            disposable swiping so every introduction carries real attention. Your current three
            matches remain open below.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDiscoveries}
          className="shrink-0 min-h-[46px] rounded-full bg-[#EAB47A] px-5 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
        >
          Demo only: reset my account
        </button>
      </div>
    </section>
  );
};
