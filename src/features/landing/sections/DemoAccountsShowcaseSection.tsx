import React from 'react';
import { Link } from 'react-router-dom';
import { LOGIN_PERSONA_PROFILES as DEMO_LOGIN_PERSONAS } from '@/data/students/loginPersonas';
import { OrbAvatar } from '@/components/ui/OrbAvatar';

export const DemoAccountsShowcaseSection: React.FC = () => {
  return (
    <section
      id="demo-accounts"
      aria-labelledby="demo-accounts-heading"
      className="relative z-10 border-t border-[rgba(243,238,230,0.1)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-tech text-[0.75rem] uppercase tracking-[0.18em] text-[#A8B1BE]">
                08 · Try It Now: Demo Accounts
              </p>
              <span className="rounded-full border border-[rgba(234,180,122,0.4)] bg-[rgba(234,180,122,0.1)] px-2.5 py-0.5 font-tech text-[0.62rem] uppercase tracking-[0.12em] text-[#EAB47A]">
                In the demo · Fictional students
              </span>
            </div>

            <h2
              id="demo-accounts-heading"
              className="font-editorial mt-4 text-[#F3EEE6]"
              style={{
                fontSize: 'clamp(2.25rem, 4.3vw, 3.6rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.02em',
              }}
            >
              Six perspectives waiting on{' '}
              <span className="italic text-[#FF8552]">Horizon Demo University.</span>
            </h2>
          </div>

          <p className="max-w-[40ch] text-sm leading-relaxed text-[#C5CDD8]">
            Pick any student orb below to jump straight into the sandbox with that profile loaded —
            or build your own reflection path in under a minute.
          </p>
        </div>

        {/* Horizontal orbital showcase of the 6 seeded students + "Build your own in 60 seconds" */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {DEMO_LOGIN_PERSONAS.map((persona) => {
            const isSam = persona.id === 'sam';
            const toneLabel = isSam
              ? 'Early sketch'
              : persona.orbSignature.energy >= 0.65
                ? 'Warm-led orb'
                : 'Cool-led orb';
            return (
              <Link
                key={persona.id}
                to={`/demo?persona=${encodeURIComponent(persona.id)}`}
                className="group flex flex-col justify-between rounded-2xl border border-[rgba(243,238,230,0.14)] bg-[rgba(12,16,25,0.84)] p-5 no-underline transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#34D1BF]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2.5">
                    <OrbAvatar signature={persona.orbSignature} size={46} />
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-2.5 w-2.5 rounded-full"
                        style={{
                          background: `linear-gradient(135deg, ${persona.orbSignature.warmHex}, ${persona.orbSignature.coolHex})`,
                        }}
                      />
                      <span className="font-tech text-[0.6rem] uppercase tracking-[0.1em] text-[#C5CDD8]">
                        {toneLabel} · {persona.mbti} sketch
                      </span>
                    </div>
                  </div>
                  <h3 className="font-editorial mt-3.5 text-2xl text-[#F3EEE6]">
                    {isSam ? `${persona.displayName} (just joined)` : persona.displayName}
                  </h3>
                  <p className="font-tech mt-0.5 text-[0.66rem] text-[#6BE5D7]">
                    {persona.program} · {persona.year}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#C5CDD8]">
                    {persona.personaTagline}
                  </p>
                </div>
                <span className="mt-4 font-tech text-[0.65rem] uppercase tracking-[0.12em] text-[#FFAD87] group-hover:text-[#34D1BF]">
                  Open as {persona.displayName} →
                </span>
              </Link>
            );
          })}

          {/* Build your own tile */}
          <Link
            to="/demo/onboarding"
            className="sm:col-span-2 lg:col-span-3 xl:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-2xl border border-[rgba(52,209,191,0.4)] bg-[linear-gradient(125deg,rgba(52,209,191,0.12),rgba(12,16,25,0.92)_60%,rgba(235,107,58,0.12))] p-6 no-underline transition-colors hover:border-[#6BE5D7]"
          >
            <div className="space-y-2 max-w-[34ch]">
              <p className="font-tech text-[0.65rem] uppercase tracking-[0.14em] text-[#6BE5D7]">
                Custom Sandbox Path
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#F3EEE6]">
                Build your own in 60 seconds
              </h3>
              <p className="text-xs leading-relaxed text-[#C5CDD8]">
                Walk through Act 1 sketch, talk with The Guide in your own words (with autofill
                available inside Judge mode), and review what stays private before matching.
              </p>
            </div>
            <span className="shrink-0 min-h-[44px] inline-flex items-center rounded-full bg-[#34D1BF] px-5 py-2 text-xs font-semibold text-[#07090F]">
              Start reflection →
            </span>
          </Link>
        </div>

        {/* 2-minute judge walkthrough strip */}
        <div className="rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(12,16,25,0.88)] px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="font-tech text-[0.66rem] uppercase tracking-[0.15em] text-[#EAB47A]">
              2-Minute Judge Walkthrough · Toggle “Judge mode” in header
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#C5CDD8]">
              Pick a persona → Reveal Top 3 → Open a Match Card → Test What-If Lab → Chat with
              simulated replies (plus “Under the hood” 6-stage inspector).
            </p>
          </div>
          <Link
            to="/demo"
            className="min-h-[40px] shrink-0 inline-flex items-center justify-center rounded-full border border-[rgba(243,238,230,0.25)] px-4 py-1.5 font-tech text-xs uppercase tracking-[0.1em] text-[#F3EEE6] no-underline hover:border-[#FF8552] hover:text-[#FF8552]"
          >
            Enter Sandbox →
          </Link>
        </div>
      </div>
    </section>
  );
};
