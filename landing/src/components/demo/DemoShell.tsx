import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { requestConfirm } from '../../store/confirmStore';
import { resolveEffectiveAnchor, useDemoStore } from '../../store/demoStore';
import { TopographicLayer } from '../ui/TopographicLayer';
import { HorizonWipe } from './HorizonWipe';
import { IdleResetManager } from './IdleResetManager';
import { JudgeTourOverlay } from './JudgeTourOverlay';
import { OrbAvatar } from './OrbAvatar';
import { SampleAnswersDrawer } from './SampleAnswersDrawer';

interface DemoShellProps {
  children: React.ReactNode;
  backgroundLayer?: React.ReactNode;
}

export const DemoShell: React.FC<DemoShellProps> = ({ children, backgroundLayer }) => {
  const { reducedMotion } = useDeviceCapabilities();
  const location = useLocation();
  const navigate = useNavigate();

  const activeUserId = useDemoStore((s) => s.activeUserId);
  const customProfile = useDemoStore((s) => s.customProfile);
  const profileOverrides = useDemoStore((s) => s.profileOverrides);
  const discoveriesUsed = useDemoStore((s) => s.discoveriesUsed);
  const discoveredResult = useDemoStore((s) => s.discoveredResult);
  const selectPersona = useDemoStore((s) => s.selectPersona);
  const resetDemoAll = useDemoStore((s) => s.resetDemoAll);
  const dirtyInProgress = useDemoStore((s) => s.assessment.dirtyInProgress);
  const judgeMode = useDemoStore((s) => s.judgeMode);
  const toggleJudgeMode = useDemoStore((s) => s.toggleJudgeMode);
  const setInspectingStudentId = useDemoStore((s) => s.setInspectingStudentId);

  const anchor = resolveEffectiveAnchor({ activeUserId, customProfile, profileOverrides });
  const firstMatchId = discoveredResult?.matches?.[0]?.candidate.id;

  const isActive = (path: string, exact = false) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  const guardedNavigate = async (to: string) => {
    if (location.pathname === to) return;
    if (location.pathname === '/demo/onboarding' && dirtyInProgress) {
      const confirmed = await requestConfirm({
        title: 'Leave the assessment?',
        consequence: 'Your progress will be lost.',
        confirmLabel: 'Leave',
        cancelLabel: 'Stay',
        tone: 'danger',
      });
      if (!confirmed) return;
    }
    navigate(to);
  };

  const handleNavClick = (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === '/demo/onboarding' && dirtyInProgress && to !== '/demo/onboarding') {
      e.preventDefault();
      void guardedNavigate(to);
    }
  };

  const handleSwitchAccount = async () => {
    const confirmed = await requestConfirm({
      title: 'Switch student account?',
      consequence: 'This clears everything in this demo session.',
      confirmLabel: 'Switch account',
      cancelLabel: 'Keep session',
      tone: 'danger',
    });
    if (!confirmed) return;
    selectPersona('');
    navigate('/demo');
  };

  const handleResetDemo = async () => {
    const confirmed = await requestConfirm({
      title: 'Reset demo session?',
      consequence: 'This clears everything in this demo session.',
      confirmLabel: 'Clear everything',
      cancelLabel: 'Keep session',
      tone: 'danger',
    });
    if (!confirmed) return;
    resetDemoAll();
    navigate('/demo');
  };

  return (
    <div className="relative min-h-screen bg-[#07090F] text-[#F3EEE6] flex flex-col">
      <a href="#demo-main" className="skip-link">
        Skip to content
      </a>

      {/* Atmospheric gradient + optional 3D horizon canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 42% at 55% 46%, rgba(235, 107, 58, 0.14), rgba(52, 209, 191, 0.06) 44%, #07090F 76%), linear-gradient(180deg, #07090F 0%, #0D121D 58%, #06080E 100%)',
        }}
      />
      {backgroundLayer && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          {backgroundLayer}
        </div>
      )}
      <TopographicLayer reducedMotion={reducedMotion} />
      <div aria-hidden="true" className="horizon-grain fixed inset-0 z-[1]" />

      {/* Top persistent sandbox bar */}
      <header className="sticky top-0 z-40 border-b border-[rgba(243,238,230,0.1)] bg-[rgba(7,9,15,0.88)] backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-2.5 lg:px-10">
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <Link
              to="/"
              onClick={handleNavClick('/')}
              className="flex items-center gap-2 text-[#F3EEE6] no-underline min-h-[38px] shrink-0"
              aria-label="HORIZON landing page"
            >
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 28 28">
                <line
                  x1="2"
                  y1="18.5"
                  x2="26"
                  y2="18.5"
                  stroke="rgba(243,238,230,0.34)"
                  strokeWidth="1.2"
                />
                <path
                  d="M6.5 18.5a7.5 7.5 0 0 1 15 0"
                  fill="none"
                  stroke="#EB6B3A"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="9.2" cy="14" r="1.9" fill="#EB6B3A" />
                <circle cx="18.8" cy="14" r="1.9" fill="#34D1BF" />
              </svg>
              <span className="text-xs sm:text-sm font-semibold tracking-[0.18em] sm:tracking-[0.2em] text-[#F3EEE6]">
                HORIZON
              </span>
            </Link>

            <span
              className="hidden xl:inline-flex items-center gap-2 rounded-full border border-[rgba(235,107,58,0.35)] bg-[rgba(235,107,58,0.1)] px-3 py-1 font-tech text-[0.66rem] tracking-[0.06em] text-[#FFAD87]"
              role="status"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF8552]" aria-hidden="true" />
              <span>Demo sandbox: fictional students, nothing is saved</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              role="switch"
              aria-checked={judgeMode}
              onClick={() => toggleJudgeMode()}
              className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 font-tech text-[0.6rem] sm:text-[0.66rem] uppercase tracking-[0.08em] transition-colors shrink-0 ${
                judgeMode
                  ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.16)] text-[#6BE5D7]'
                  : 'border-[rgba(243,238,230,0.18)] bg-transparent text-[#A8B1BE] hover:border-[#34D1BF] hover:text-[#F3EEE6]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
                  judgeMode ? 'bg-[#34D1BF] shadow-[0_0_8px_#34D1BF]' : 'bg-[#7C8798]'
                }`}
              />
              <span className="hidden md:inline">Judge mode</span>
              <span className="md:hidden">Judge</span>
            </button>

            {anchor ? (
              <div className="flex items-center gap-1.5 rounded-full border border-[rgba(243,238,230,0.16)] bg-[rgba(14,19,29,0.8)] pl-2 sm:pl-1 pr-2 sm:pr-2.5 py-0.5 min-w-0">
                <span className="hidden sm:inline-flex shrink-0">
                  <OrbAvatar signature={anchor.orbSignature} size={24} />
                </span>
                <span className="text-[0.72rem] sm:text-xs font-medium text-[#F3EEE6] max-w-[74px] sm:max-w-[100px] truncate">
                  {anchor.displayName}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSwitchAccount()}
                  className="rounded-full border border-[rgba(243,238,230,0.2)] px-2 py-0.5 font-tech text-[0.58rem] sm:text-[0.64rem] uppercase tracking-[0.06em] text-[#C5CDD8] transition-colors hover:border-[#34D1BF] hover:text-[#34D1BF]"
                >
                  Switch
                </button>
              </div>
            ) : (
              <span className="font-tech hidden lg:inline-block text-[0.66rem] uppercase tracking-[0.12em] text-[#A8B1BE]">
                Demo walkthrough · ~2 min
              </span>
            )}

            <button
              type="button"
              onClick={() => void handleResetDemo()}
              className="min-h-[36px] shrink-0 rounded-full border border-[rgba(243,238,230,0.16)] bg-transparent px-2.5 sm:px-3 py-1 font-tech text-[0.6rem] sm:text-[0.66rem] uppercase tracking-[0.08em] text-[#A8B1BE] transition-colors hover:border-[#FF8552] hover:text-[#FF8552]"
            >
              <span className="hidden md:inline">Reset demo</span>
              <span className="md:hidden">Reset</span>
            </button>
          </div>
        </div>

        {/* Tablet/mobile compact persistent sandbox notice */}
        <div className="xl:hidden border-t border-[rgba(243,238,230,0.08)] bg-[rgba(235,107,58,0.08)] px-3 py-1 text-center font-tech text-[0.6rem] sm:text-[0.64rem] text-[#FFAD87]">
          Demo sandbox: fictional students, nothing is saved
        </div>
      </header>

      {/* Main layout: slim left rail on desktop + fluid content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1">
        <aside
          aria-label="Demo navigation"
          className="hidden lg:block w-60 shrink-0 border-r border-[rgba(243,238,230,0.08)] px-5 py-7"
        >
          <div className="sticky top-24 flex max-h-[calc(100vh-8rem)] flex-col justify-between gap-6 overflow-y-auto">
            <div className="space-y-6">
            <div>
              <p className="font-tech text-[0.65rem] uppercase tracking-[0.16em] text-[#7C8798] px-3 mb-2">
                Horizon Demo Space
              </p>
              <nav aria-label="Demo sections" className="space-y-1">
                <Link
                  to="/demo"
                  onClick={handleNavClick('/demo')}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm no-underline transition-colors ${
                    isActive('/demo', true)
                      ? 'bg-[rgba(235,107,58,0.14)] text-[#F3EEE6] border border-[rgba(235,107,58,0.35)]'
                      : 'text-[#A8B1BE] hover:bg-[rgba(243,238,230,0.05)] hover:text-[#F3EEE6]'
                  }`}
                >
                  <span>Choose persona</span>
                  <span className="font-tech text-[0.65rem] text-[#7C8798]">01</span>
                </Link>

                <Link
                  to="/demo/onboarding"
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm no-underline transition-colors ${
                    isActive('/demo/onboarding')
                      ? 'bg-[rgba(235,107,58,0.14)] text-[#F3EEE6] border border-[rgba(235,107,58,0.35)]'
                      : 'text-[#A8B1BE] hover:bg-[rgba(243,238,230,0.05)] hover:text-[#F3EEE6]'
                  }`}
                >
                  <span>Assessment</span>
                  <span className="font-tech text-[0.65rem] text-[#7C8798]">02</span>
                </Link>

                <Link
                  to="/demo/discover"
                  onClick={handleNavClick('/demo/discover')}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm no-underline transition-colors ${
                    isActive('/demo/discover')
                      ? 'bg-[rgba(52,209,191,0.12)] text-[#F3EEE6] border border-[rgba(52,209,191,0.35)]'
                      : 'text-[#A8B1BE] hover:bg-[rgba(243,238,230,0.05)] hover:text-[#F3EEE6]'
                  }`}
                >
                  <span>Top-3 Discover</span>
                  <span className="flex items-center gap-1" aria-label={`${2 - discoveriesUsed} suns remaining`}>
                    {[0, 1].map((idx) => (
                      <span
                        key={idx}
                        className={`h-2 w-2 rounded-full ${
                          idx < 2 - discoveriesUsed ? 'bg-[#EB6B3A]' : 'bg-[rgba(243,238,230,0.18)]'
                        }`}
                      />
                    ))}
                  </span>
                </Link>

                {firstMatchId && (
                  <Link
                    to={`/demo/match/${firstMatchId}`}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm no-underline transition-colors ${
                      isActive('/demo/match')
                        ? 'bg-[rgba(234,180,122,0.14)] text-[#F3EEE6] border border-[rgba(234,180,122,0.35)]'
                        : 'text-[#A8B1BE] hover:bg-[rgba(243,238,230,0.05)] hover:text-[#F3EEE6]'
                    }`}
                  >
                    <span>Match Card</span>
                    <span className="font-tech text-[0.65rem] text-[#EAB47A]">04</span>
                  </Link>
                )}
              </nav>
            </div>

            <div className="rounded-2xl border border-[rgba(243,238,230,0.1)] bg-[rgba(14,19,29,0.68)] p-4">
              <p className="font-tech text-[0.65rem] uppercase tracking-[0.14em] text-[#EAB47A]">
                Demo walkthrough · ~2 min
              </p>
              <ol className="mt-2.5 space-y-1.5 pl-4 text-xs text-[#A8B1BE] leading-relaxed">
                <li>Enter a student persona</li>
                <li>Reveal 3 grounded matches</li>
                <li>Inspect “from your answers” proof</li>
                <li>Test What-If shifts & simulated chat</li>
              </ol>
              {judgeMode && anchor && (
                <button
                  type="button"
                  onClick={() => setInspectingStudentId(anchor.id)}
                  className="mt-3 w-full min-h-[38px] rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-3 py-1.5 text-xs font-medium text-[#6BE5D7] transition-colors hover:bg-[rgba(52,209,191,0.2)]"
                >
                  See how {anchor.displayName} answered
                </button>
              )}
            </div>
          </div>

            <Link
              to="/"
              onClick={handleNavClick('/')}
              className="inline-flex min-h-[44px] items-center gap-2 px-3 text-xs text-[#A8B1BE] no-underline hover:text-[#F3EEE6]"
            >
              <span aria-hidden="true">←</span>
              <span>Back to HORIZON overview</span>
            </Link>
          </div>
        </aside>

        <div className="flex flex-1 flex-col min-w-0 pb-24 lg:pb-10">
          <main id="demo-main" className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
            <HorizonWipe routeKey={location.pathname} reducedMotion={reducedMotion}>
              {children}
            </HorizonWipe>
          </main>

          <footer className="border-t border-[rgba(243,238,230,0.08)] px-4 py-5 sm:px-8 lg:px-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#7C8798]">
              <p className="font-tech">
                Fictional students. Nothing you do here is saved or shared.
              </p>
              <p>Zero compatibility percentages shown · Session-only sandbox</p>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile demo navigation"
        className={`fixed bottom-0 inset-x-0 z-40 grid ${firstMatchId ? 'grid-cols-4' : 'grid-cols-3'} border-t border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.92)] backdrop-blur-md lg:hidden`}
      >
        <Link
          to="/demo"
          onClick={handleNavClick('/demo')}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[0.7rem] no-underline ${
            isActive('/demo', true) ? 'text-[#FF8552]' : 'text-[#A8B1BE]'
          }`}
        >
          <span className="font-tech uppercase tracking-[0.08em]">Personas</span>
        </Link>
        <Link
          to="/demo/onboarding"
          className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[0.7rem] no-underline ${
            isActive('/demo/onboarding') ? 'text-[#FF8552]' : 'text-[#A8B1BE]'
          }`}
        >
          <span className="font-tech uppercase tracking-[0.08em]">Assessment</span>
        </Link>
        <Link
          to="/demo/discover"
          onClick={handleNavClick('/demo/discover')}
          className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[0.7rem] no-underline ${
            isActive('/demo/discover') ? 'text-[#34D1BF]' : 'text-[#A8B1BE]'
          }`}
        >
          <span className="font-tech uppercase tracking-[0.08em]">Discover</span>
        </Link>
        {firstMatchId && (
          <Link
            to={`/demo/match/${firstMatchId}`}
            onClick={handleNavClick(`/demo/match/${firstMatchId}`)}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[0.7rem] no-underline ${
              isActive('/demo/match') || isActive('/demo/chat')
                ? 'text-[#EAB47A]'
                : 'text-[#A8B1BE]'
            }`}
          >
            <span className="font-tech uppercase tracking-[0.08em]">Match</span>
          </Link>
        )}
      </nav>

      <SampleAnswersDrawer reducedMotion={reducedMotion} />
      <JudgeTourOverlay reducedMotion={reducedMotion} />
      <IdleResetManager />
    </div>
  );
};
