import React, { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { DEMO_LOGIN_PERSONAS, DEMO_UNIVERSITY_NAME } from '@/data/demoStudents';
import { DemoShell } from '@/app/DemoShell';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { useDemoStore } from '@/lib/demoStore';

const PERSONA_BADGE_MAP: Record<string, string> = {
  aarav: 'Structured · Reflective · Research',
  meera: 'Expressive · Venture Design · Social',
  kabir: 'Practical · Engineering · Placement',
  zoya: 'Deep Values · Writing & Counseling',
  rohan: 'Debater · Fast · Entrepreneurial',
  sam: 'Baseline only · Low-evidence guard',
};

export const DemoAccountPickerPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedParam = searchParams.get('persona')?.trim().toLowerCase() ?? null;
  const preselectedPersona = preselectedParam
    ? DEMO_LOGIN_PERSONAS.find((p) => p.id === preselectedParam)
    : undefined;

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const selectPersona = useDemoStore((s) => s.selectPersona);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);
  const appliedParamRef = useRef<string | null>(null);

  useEffect(() => {
    document.title = preselectedPersona
      ? `${preselectedPersona.displayName} Pre-Selected · Demo Sandbox | HORIZON`
      : 'Demo Sandbox | HORIZON';
  }, [preselectedPersona]);

  useEffect(() => {
    if (!preselectedPersona) return;
    if (appliedParamRef.current === preselectedPersona.id) return;
    appliedParamRef.current = preselectedPersona.id;
    if (activeUserId !== preselectedPersona.id) {
      selectPersona(preselectedPersona.id);
    }
  }, [preselectedPersona, activeUserId, selectPersona]);

  const handleEnterAs = (personaId: string) => {
    selectPersona(personaId);
    navigate('/demo/discover');
  };

  return (
    <DemoShell>
      <div className="mx-auto max-w-[1060px]">
        {/* Editorial campus sign-in header */}
        <header className="max-w-[44rem]">
          <p className="font-tech text-xs uppercase tracking-[0.16em] text-[#EAB47A]">
            {DEMO_UNIVERSITY_NAME} · Simulated Portal
          </p>
          <h1
            className="font-editorial mt-3 text-[#F3EEE6]"
            style={{
              fontSize: 'clamp(2.25rem, 4.5vw, 3.65rem)',
              lineHeight: 1.02,
              letterSpacing: '-0.022em',
            }}
          >
            Choose a student perspective,{' '}
            <span className="italic text-[#F3EEE6]">or sketch your own.</span>
          </h1>
          <p className="mt-4 text-[1.02rem] leading-relaxed text-[#C5CDD8]">
            Each card enters a temporary browser session at {DEMO_UNIVERSITY_NAME}. There are no
            passwords, photos, or compatibility percentages — only the reflections each student
            chose to answer.
          </p>

          {preselectedPersona && (
            <div
              role="status"
              className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(52,209,191,0.45)] bg-[rgba(52,209,191,0.1)] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <OrbAvatar signature={preselectedPersona.orbSignature} size={32} />
                <p className="text-xs sm:text-sm text-[#F3EEE6]">
                  Pre-selected via link: <strong>{preselectedPersona.displayName}</strong> (
                  {preselectedPersona.program})
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleEnterAs(preselectedPersona.id)}
                className="min-h-[38px] rounded-full bg-[#34D1BF] px-4 py-1 text-xs font-semibold text-[#07090F] hover:bg-[#6BE5D7]"
              >
                Continue to Discover as {preselectedPersona.displayName} →
              </button>
            </div>
          )}
        </header>

        {/* Asymmetric featured self-build invite + 6 fictional persona cards */}
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DEMO_LOGIN_PERSONAS.map((persona) => {
            const isSam = persona.id === 'sam';
            const isPreselected = preselectedPersona?.id === persona.id;
            const titleLabel = isSam ? `${persona.displayName} (just joined)` : persona.displayName;
            const roleTag = PERSONA_BADGE_MAP[persona.id] ?? `${persona.program}`;

            return (
              <article
                key={persona.id}
                className={`group flex flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 ${
                  isPreselected
                    ? 'border-[#34D1BF] bg-[linear-gradient(155deg,rgba(52,209,191,0.14),rgba(14,19,29,0.92))] ring-2 ring-[rgba(52,209,191,0.38)]'
                    : isSam
                      ? 'border-[rgba(234,180,122,0.34)] bg-[linear-gradient(155deg,rgba(234,180,122,0.08),rgba(14,19,29,0.88))]'
                      : 'border-[rgba(243,238,230,0.14)] bg-[rgba(14,19,29,0.84)] hover:border-[rgba(235,107,58,0.45)]'
                }`}
                style={{ transitionTimingFunction: 'var(--ease-horizon)' }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <OrbAvatar signature={persona.orbSignature} size={56} />
                    <span className="rounded-full border border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.55)] px-2.5 py-1 font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#C5CDD8]">
                      {persona.mbti}
                    </span>
                  </div>

                  <h2 className="font-editorial mt-4 text-2xl tracking-[-0.015em] text-[#F3EEE6]">
                    {titleLabel}
                  </h2>

                  <p className="font-tech mt-1 text-[0.7rem] text-[#7C8798] break-all">
                    {persona.email}
                  </p>

                  <p className="mt-2 font-tech text-[0.7rem] uppercase tracking-[0.09em] text-[#34D1BF]">
                    {persona.program} · {persona.year}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#C5CDD8]">
                    {persona.personaTagline}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[rgba(243,238,230,0.09)]">
                  <p className="font-tech text-[0.65rem] uppercase tracking-[0.1em] text-[#A8B1BE] mb-3.5">
                    {roleTag}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleEnterAs(persona.id)}
                    className={`w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                      isSam
                        ? 'border border-[rgba(234,180,122,0.45)] bg-[rgba(234,180,122,0.14)] text-[#F3EEE6] hover:bg-[#EAB47A] hover:text-[#07090F]'
                        : 'bg-[#F3EEE6] text-[#07090F] hover:bg-[#FF8552]'
                    }`}
                  >
                    <span>Enter as {persona.displayName}</span>
                    <span aria-hidden="true">→</span>
                  </button>

                  {judgeMode && (
                    <button
                      type="button"
                      onClick={() => setInspectingStudentId(persona.id)}
                      className="mt-2.5 w-full min-h-[40px] rounded-full border border-[rgba(52,209,191,0.38)] bg-[rgba(52,209,191,0.08)] px-4 py-1.5 text-xs font-medium text-[#6BE5D7] transition-colors hover:bg-[rgba(52,209,191,0.18)]"
                    >
                      See how {persona.displayName} answered
                    </button>
                  )}
                </div>
              </article>
            );
          })}

          {/* 7th card: Build your own in 60 seconds */}
          <article className="md:col-span-2 lg:col-span-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 rounded-2xl border border-[rgba(52,209,191,0.34)] bg-[linear-gradient(115deg,rgba(52,209,191,0.11)_0%,rgba(14,19,29,0.92)_55%,rgba(235,107,58,0.1)_100%)] p-6 sm:p-7">
            <div className="max-w-[38rem]">
              <p className="font-tech text-[0.7rem] uppercase tracking-[0.16em] text-[#34D1BF]">
                Custom Perspective · 60 seconds
              </p>
              <h2 className="font-editorial mt-2 text-2xl sm:text-3xl text-[#F3EEE6]">
                Or build your own profile and run live against the pool
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C5CDD8]">
                Walk through a brief tendencies sketch, talk with the Guide in your own words, and
                decide quote by quote what future matches can ever see.
              </p>
            </div>

            <Link
              to="/demo/onboarding"
              className="shrink-0 min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#34D1BF] px-6 py-3 text-sm font-semibold text-[#07090F] no-underline transition-colors hover:bg-[#6ee7da]"
            >
              <span>Build your own in 60 seconds</span>
              <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(243,238,230,0.1)] pt-5 text-xs text-[#A8B1BE]">
          <span>New to this sandbox? Replay the 6-slide overview before picking an account.</span>
          <Link
            to="/demo/intro?replay=1&next=%2Fdemo"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[rgba(52,209,191,0.38)] px-4 py-1.5 font-tech text-[0.68rem] uppercase tracking-[0.1em] text-[#6BE5D7] no-underline transition-colors hover:border-[#34D1BF] hover:bg-[rgba(52,209,191,0.1)]"
          >
            <span>How this demo works</span>
            <span aria-hidden="true">→</span>
          </Link>
        </footer>
      </div>
    </DemoShell>
  );
};
