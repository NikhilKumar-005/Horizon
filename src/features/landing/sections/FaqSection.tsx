import React, { useId, useState } from 'react';

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: 'Is this a dating app?',
    a: 'No. HORIZON is designed for meaningful campus connections — friends, study partners, project collaborators, and deep-conversation peers. Profiles carry no photos, no appearance signals, no gender field, and no swiping.',
  },
  {
    q: 'Is the test the real MBTI?',
    a: 'No. It is an original MBTI-style tendencies sketch (Quick 20 or Full 40 everyday campus dilemmas) built only to sketch a starting hypothesis — never the commercial Myers-Briggs instrument.',
  },
  {
    q: 'What if my test result doesn’t feel like me?',
    a: 'You mark any bar “Not quite” right away, and The Guide explores that tension in plain language. Your own words always override the initial sketch.',
  },
  {
    q: 'What does the Guide do with what I say?',
    a: 'It extracts only concise reflection notes anchored to verbatim quotes you actually wrote — and surfaces them immediately so you can edit, remove, or keep them “Matching only.”',
  },
  {
    q: 'Why no percentage?',
    a: 'Reducing two people to a single compatibility percentage creates false certainty and hides what actually connects or stretches them. HORIZON uses qualitative clarity labels and quoted reasoning instead.',
  },
  {
    q: 'Do I have to answer everything?',
    a: 'No. Only the brief tendencies sketch is required; every topic and stance with The Guide is skippable or “I’d rather not say,” and sensitive topics are never pushed.',
  },
  {
    q: 'Why only two discoveries?',
    a: 'Planned pacing: two deliberate discoveries a year counteract disposable browsing so each introduction carries real attention. If you open the sandbox demo, see “How this demo works” before you start for how resets work.',
  },
  {
    q: 'Who can join?',
    a: 'Planned for production: verified university students with an institutional campus email address. You can preview the concept without signup in the interactive demo (see “How this demo works” before you start).',
  },
  {
    q: 'Is it live yet?',
    a: 'No — HORIZON is a concept in development. Real campus cohorts are Planned, while an interactive sandbox demo with fictional students is available via Try the demo (see “How this demo works” before you start).',
  },
  {
    q: 'Is the chat with a real person?',
    a: 'Not in the demo. Clicking through to conversation opens a clearly badged simulated persona grounded strictly in that fictional profile (see “How this demo works” before you start). Real student-to-student chat is Planned.',
  },
  {
    q: 'What happens to my data in the demo?',
    a: 'Nothing is saved or shared. Every reflection, match reveal, and simulated chat stays strictly in your current browser tab (sessionStorage) and resets automatically when idle (see “How this demo works” before you start).',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);
  const baseId = useId();

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
              11 · Honest Answers
            </p>
            <h2
              id="faq-heading"
              className="font-editorial mt-4 text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.2vw, 3.4rem)',
                lineHeight: 1.04,
                letterSpacing: '-0.02em',
              }}
            >
              Frequently asked.
            </h2>
          </div>

          <div className="lg:col-span-8 border-t border-[rgba(243,238,230,0.14)]">
            {FAQS.map((item, idx) => {
              const isOpen = openIndices.includes(idx);
              const panelId = `${baseId}-panel-${idx}`;
              const btnId = `${baseId}-btn-${idx}`;

              return (
                <div
                  key={item.q}
                  className="border-b border-[rgba(243,238,230,0.14)]"
                >
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left min-h-[54px] text-[#F3EEE6] hover:text-[#FF8552] transition-colors"
                    >
                      <span className="font-editorial text-xl sm:text-[1.65rem] leading-tight">
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-tech shrink-0 text-lg text-[#A8B1BE] transition-transform duration-300"
                        style={{
                          transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                          transitionTimingFunction: 'var(--ease-horizon)',
                        }}
                      >
                        +
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="accordion-grid"
                    data-open={isOpen ? 'true' : 'false'}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pr-8 max-w-[62ch] text-[0.96rem] leading-relaxed text-[#C5CDD8]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
