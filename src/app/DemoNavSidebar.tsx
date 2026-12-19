import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { StudentProfile } from '@/types/horizon';

interface DemoNavSidebarProps {
  discoveriesUsed: number;
  firstMatchId?: string;
  judgeMode: boolean;
  anchor: StudentProfile | null;
  onInspectStudent: (id: string) => void;
  onNavClick: (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const DemoNavSidebar: React.FC<DemoNavSidebarProps> = ({
  discoveriesUsed,
  firstMatchId,
  judgeMode,
  anchor,
  onInspectStudent,
  onNavClick,
}) => {
  const location = useLocation();
  const isActive = (path: string, exact = false) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  return (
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
                onClick={onNavClick('/demo')}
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
                onClick={onNavClick('/demo/discover')}
                className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm no-underline transition-colors ${
                  isActive('/demo/discover')
                    ? 'bg-[rgba(52,209,191,0.12)] text-[#F3EEE6] border border-[rgba(52,209,191,0.35)]'
                    : 'text-[#A8B1BE] hover:bg-[rgba(243,238,230,0.05)] hover:text-[#F3EEE6]'
                }`}
              >
                <span>Top-3 Discover</span>
                <span
                  className="flex items-center gap-1"
                  aria-label={`${2 - discoveriesUsed} suns remaining`}
                >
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
                onClick={() => onInspectStudent(anchor.id)}
                className="mt-3 w-full min-h-[38px] rounded-full border border-[rgba(52,209,191,0.4)] bg-[rgba(52,209,191,0.1)] px-3 py-1.5 text-xs font-medium text-[#6BE5D7] transition-colors hover:bg-[rgba(52,209,191,0.2)]"
              >
                See how {anchor.displayName} answered
              </button>
            )}
          </div>
        </div>

        <Link
          to="/"
          onClick={onNavClick('/')}
          className="inline-flex min-h-[44px] items-center gap-2 px-3 text-xs text-[#A8B1BE] no-underline hover:text-[#F3EEE6]"
        >
          <span aria-hidden="true">←</span>
          <span>Back to HORIZON overview</span>
        </Link>
      </div>
    </aside>
  );
};
