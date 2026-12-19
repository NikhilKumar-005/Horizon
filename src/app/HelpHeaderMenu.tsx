import React, { useEffect, useRef, useState } from 'react';

interface HelpHeaderMenuProps {
  currentTarget: string;
  onOpenIntro: (introUrl: string) => void;
}

export const HelpHeaderMenu: React.FC<HelpHeaderMenuProps> = ({
  currentTarget,
  onOpenIntro,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const introTarget = `/demo/intro?replay=1&next=${encodeURIComponent(currentTarget || '/demo')}`;

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="Demo help menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[rgba(243,238,230,0.18)] bg-transparent px-2.5 py-1 font-tech text-[0.66rem] uppercase tracking-[0.08em] text-[#C5CDD8] transition-colors hover:border-[#34D1BF] hover:text-[#F3EEE6]"
      >
        <span aria-hidden="true">?</span>
        <span className="hidden xl:inline">Help</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Demo help actions"
          className="absolute right-0 mt-2 w-60 rounded-2xl border border-[rgba(243,238,230,0.18)] bg-[#0E131D] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.85)] z-50"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenIntro(introTarget);
            }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#F3EEE6] transition-colors hover:bg-[rgba(52,209,191,0.14)] hover:text-[#6BE5D7]"
          >
            <span>How this demo works</span>
            <span aria-hidden="true" className="text-[#34D1BF]">
              →
            </span>
          </button>
          <p className="mt-1 border-t border-[rgba(243,238,230,0.08)] px-3 pt-2 pb-1 text-[0.68rem] leading-relaxed text-[#A8B1BE]">
            Replay the 6-step overview or toggle <strong className="text-[#F3EEE6]">Tour mode</strong>{' '}
            for highlights &amp; Under the hood.
          </p>
        </div>
      )}
    </div>
  );
};
