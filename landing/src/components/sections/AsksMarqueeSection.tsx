import React, { useState } from 'react';

interface AsksMarqueeSectionProps {
  reducedMotion: boolean;
}

const OTHER_APP_PROMPTS = [
  'What do you look like?',
  'What are your hobbies?',
  'How popular are you?',
  'Left or right in two seconds?',
  'Post your best campus photos.',
];

const HORIZON_PROMPTS = [
  'How do you interpret the world?',
  'How do you respond when life gets hard?',
  'What kind of people help you grow?',
  'What values stay non-negotiable under pressure?',
];

export const AsksMarqueeSection: React.FC<AsksMarqueeSectionProps> = ({ reducedMotion }) => {
  const [paused, setPaused] = useState(false);
  const effectivePaused = reducedMotion || paused;

  return (
    <section
      aria-labelledby="asks-heading"
      className="relative z-10 overflow-hidden border-t border-[rgba(243,238,230,0.1)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
            09 · A Different Set of Questions
          </p>
          <h2 id="asks-heading" className="sr-only">
            Other apps ask versus what HORIZON asks
          </h2>
        </div>

        {/* Mandatory WCAG 2.2.2 Pause control for motion > 5s */}
        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="min-h-[40px] rounded-full border border-[rgba(243,238,230,0.2)] px-4 py-1.5 font-tech text-xs text-[#C5CDD8] hover:border-[#F3EEE6] hover:text-[#F3EEE6] transition-colors"
          >
            {paused ? 'Resume marquee' : 'Pause marquee'}
          </button>
        )}
      </div>

      {/* Top Row: Other apps ask (muted, drifting left) */}
      <div className="relative py-4">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 mb-3">
          <span className="font-tech text-xs uppercase tracking-[0.15em] text-[#7C8798]">
            Other apps ask:
          </span>
        </div>

        {reducedMotion ? (
          <ul className="mx-auto flex max-w-[1380px] flex-wrap gap-x-8 gap-y-2 px-5 sm:px-8 lg:px-12">
            {OTHER_APP_PROMPTS.slice(0, 3).map((q) => (
              <li key={q} className="font-tech text-lg text-[#9DA7B7]">
                {q}
              </li>
            ))}
          </ul>
        ) : (
          <div className="marquee-mask flex overflow-hidden select-none">
            <div
              className="marquee-track flex shrink-0 items-center gap-12 pr-12"
              style={{
                animationPlayState: effectivePaused ? 'paused' : 'running',
                animationDirection: 'normal',
                animationDuration: '38s',
              }}
            >
              {[...OTHER_APP_PROMPTS, ...OTHER_APP_PROMPTS].map((item, i) => (
                <span
                  key={`other-a-${i}`}
                  className="font-tech whitespace-nowrap text-xl sm:text-2xl text-[#9DA7B7]"
                >
                  {item}
                  <span className="ml-12 text-[rgba(243,238,230,0.16)]" aria-hidden="true">
                    /
                  </span>
                </span>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="marquee-track flex shrink-0 items-center gap-12 pr-12"
              style={{
                animationPlayState: effectivePaused ? 'paused' : 'running',
                animationDirection: 'normal',
                animationDuration: '38s',
              }}
            >
              {[...OTHER_APP_PROMPTS, ...OTHER_APP_PROMPTS].map((item, i) => (
                <span
                  key={`other-b-${i}`}
                  className="font-tech whitespace-nowrap text-xl sm:text-2xl text-[#9DA7B7]"
                >
                  {item}
                  <span className="ml-12 text-[rgba(243,238,230,0.16)]">/</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: HORIZON asks (large warm serif, drifting right) */}
      <div className="relative mt-6 border-t border-[rgba(243,238,230,0.08)] pt-8">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 mb-3">
          <span className="font-tech text-xs uppercase tracking-[0.15em] text-[#FF8552]">
            HORIZON asks:
          </span>
        </div>

        {reducedMotion ? (
          <ul className="mx-auto flex max-w-[1380px] flex-wrap gap-x-10 gap-y-3 px-5 sm:px-8 lg:px-12">
            {HORIZON_PROMPTS.slice(0, 3).map((q) => (
              <li key={q} className="font-editorial text-3xl sm:text-4xl text-[#F3EEE6]">
                {q}
              </li>
            ))}
          </ul>
        ) : (
          <div className="marquee-mask flex overflow-hidden select-none">
            <div
              className="marquee-track flex shrink-0 items-center gap-14 pr-14"
              style={{
                animationPlayState: effectivePaused ? 'paused' : 'running',
                animationDirection: 'reverse',
                animationDuration: '46s',
              }}
            >
              {[...HORIZON_PROMPTS, ...HORIZON_PROMPTS].map((item, i) => (
                <span
                  key={`hzn-a-${i}`}
                  className="font-editorial whitespace-nowrap text-3xl sm:text-5xl text-[#F3EEE6]"
                >
                  {item}
                  <span className="ml-14 italic text-[#34D1BF]" aria-hidden="true">
                    ·
                  </span>
                </span>
              ))}
            </div>
            <div
              aria-hidden="true"
              className="marquee-track flex shrink-0 items-center gap-14 pr-14"
              style={{
                animationPlayState: effectivePaused ? 'paused' : 'running',
                animationDirection: 'reverse',
                animationDuration: '46s',
              }}
            >
              {[...HORIZON_PROMPTS, ...HORIZON_PROMPTS].map((item, i) => (
                <span
                  key={`hzn-b-${i}`}
                  className="font-editorial whitespace-nowrap text-3xl sm:text-5xl text-[#F3EEE6]"
                >
                  {item}
                  <span className="ml-14 italic text-[#34D1BF]">·</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
