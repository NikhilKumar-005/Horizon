import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDeviceCapabilities } from '@/lib/useDeviceCapabilities';
import { requestConfirm } from '@/lib/confirmStore';
import { resolveEffectiveAnchor, useDemoStore } from '@/lib/demoStore';
import { TopographicLayer } from '@/components/ui/TopographicLayer';
import { HorizonWipe } from '@/components/ui/HorizonWipe';
import { DemoNavSidebar } from '@/app/DemoNavSidebar';
import { HelpHeaderMenu } from '@/app/HelpHeaderMenu';
import { IdleResetManager } from '@/features/demo/IdleResetManager';
import { JudgeTourOverlay } from '@/features/demo/JudgeTourOverlay';
import { OrbAvatar } from '@/components/ui/OrbAvatar';
import { SampleAnswersDrawer } from '@/features/demo/SampleAnswersDrawer';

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
              <span className="hidden md:inline">Tour mode</span>
              <span className="md:hidden">Tour</span>
            </button>

            <HelpHeaderMenu
              currentTarget={`${location.pathname}${location.search}`}
              onOpenIntro={(target) => void guardedNavigate(target)}
            />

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
        <DemoNavSidebar
          discoveriesUsed={discoveriesUsed}
          firstMatchId={firstMatchId}
          judgeMode={judgeMode}
          anchor={anchor}
          onInspectStudent={setInspectingStudentId}
          onNavClick={handleNavClick}
        />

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
