import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useConfirmStore } from '../../store/confirmStore';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  consequence: string;
  detail?: string;
  confirmLabel: string;
  cancelLabel?: string;
  holdToConfirm?: boolean;
  holdDurationMs?: number;
  tone?: 'ember' | 'danger' | 'teal';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  consequence,
  detail,
  confirmLabel,
  cancelLabel = 'Cancel',
  holdToConfirm = false,
  holdDurationMs = 1200,
  tone = 'ember',
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const safeBtnRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const stopHold = useCallback(() => {
    setHolding(false);
    setHoldProgress(0);
    holdStartRef.current = null;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (open && !dlg.open) {
      completedRef.current = false;
      stopHold();
      dlg.showModal();
      window.requestAnimationFrame(() => {
        safeBtnRef.current?.focus();
      });
    } else if (!open && dlg.open) {
      stopHold();
      dlg.close();
    }
  }, [open, stopHold]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    const handleCancelEvent = (e: Event) => {
      // Prevent default synchronous close race so parent controls state cleanly
      e.preventDefault();
      stopHold();
      onCancel();
    };

    dlg.addEventListener('cancel', handleCancelEvent);
    return () => {
      dlg.removeEventListener('cancel', handleCancelEvent);
    };
  }, [onCancel, stopHold]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHold = useCallback(() => {
    if (!holdToConfirm || completedRef.current) return;
    if (holdStartRef.current !== null) return;

    setHolding(true);
    holdStartRef.current = performance.now();

    const step = (now: number) => {
      if (holdStartRef.current === null || completedRef.current) return;
      const elapsed = now - holdStartRef.current;
      const progress = Math.min(1, elapsed / holdDurationMs);
      setHoldProgress(progress);

      if (progress >= 1) {
        completedRef.current = true;
        stopHold();
        onConfirm();
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [holdToConfirm, holdDurationMs, onConfirm, stopHold]);

  const handleConfirmClick = () => {
    if (holdToConfirm) return; // handled by hold gesture / hold keyboard
    stopHold();
    onConfirm();
  };

  const handleHoldKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!holdToConfirm) return;
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      beginHold();
    }
  };

  const handleHoldKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!holdToConfirm) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!completedRef.current) {
        stopHold();
      }
    }
  };

  const ringRadius = 10;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - holdProgress);

  const confirmStyle =
    tone === 'teal'
      ? 'bg-[#34D1BF] text-[#07090F] hover:bg-[#6FE5D7]'
      : tone === 'danger'
        ? 'bg-[#FF734D] text-[#07090F] hover:bg-[#FF8E6D]'
        : 'bg-[#F3EEE6] text-[#07090F] hover:bg-[#FF8552]';

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      closedby="closerequest"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="horizon-dialog horizon-confirm-dialog relative overflow-hidden"
    >
      <div aria-hidden="true" className="horizon-grain pointer-events-none absolute inset-0 opacity-20" />

      <div className="relative p-6 sm:p-7">
        <p className="font-tech text-[0.68rem] uppercase tracking-[0.16em] text-[#FF8552]">
          {holdToConfirm ? 'Deliberate Action · Hold to Confirm' : 'Confirm Decision'}
        </p>

        <h1
          id={titleId}
          className="font-editorial mt-2 text-2xl sm:text-3xl leading-[1.08] text-[#F3EEE6]"
        >
          {title}
        </h1>

        <p id={descId} className="mt-3 text-sm leading-relaxed text-[#D4DCE6]">
          {consequence}
        </p>

        {detail && (
          <p className="mt-2.5 rounded-xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.58)] px-3.5 py-2.5 text-xs leading-relaxed text-[#A8B1BE]">
            {detail}
          </p>
        )}

        {holdToConfirm && (
          <p className="mt-3 font-tech text-[0.66rem] uppercase tracking-[0.12em] text-[#EAB47A]">
            {holding ? 'Keep holding until the ring completes…' : 'Press & hold (or hold Space/Enter) for 1.2s'}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[rgba(243,238,230,0.1)] pt-4">
          <button
            ref={safeBtnRef}
            type="button"
            onClick={() => {
              stopHold();
              onCancel();
            }}
            className="min-h-[44px] rounded-full border border-[rgba(243,238,230,0.26)] bg-[rgba(7,9,15,0.55)] px-5 py-2 text-sm font-medium text-[#F3EEE6] transition-colors hover:border-[#F3EEE6]"
          >
            {cancelLabel}
          </button>

          {holdToConfirm ? (
            <button
              type="button"
              onPointerDown={beginHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={handleHoldKeyDown}
              onKeyUp={handleHoldKeyUp}
              onBlur={stopHold}
              aria-description="Press and hold for 1.2 seconds to confirm"
              className={`relative min-h-[44px] select-none touch-none inline-flex items-center gap-2.5 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${confirmStyle}`}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="-ml-1 shrink-0">
                <circle
                  cx="12"
                  cy="12"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(7,9,15,0.2)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="12"
                  cy="12"
                  r={ringRadius}
                  fill="none"
                  stroke="#07090F"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 12 12)"
                />
              </svg>
              <span>{holding ? 'Holding…' : confirmLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmClick}
              className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-semibold transition-colors ${confirmStyle}`}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
};

export const GlobalConfirmHost: React.FC = () => {
  const open = useConfirmStore((s) => s.open);
  const options = useConfirmStore((s) => s.options);
  const resolveConfirm = useConfirmStore((s) => s.resolveConfirm);

  if (!options) {
    return (
      <ConfirmDialog
        open={false}
        title=""
        consequence=""
        confirmLabel="Confirm"
        onConfirm={() => resolveConfirm(true)}
        onCancel={() => resolveConfirm(false)}
      />
    );
  }

  return (
    <ConfirmDialog
      open={open}
      title={options.title}
      consequence={options.consequence}
      detail={options.detail}
      confirmLabel={options.confirmLabel}
      cancelLabel={options.cancelLabel}
      holdToConfirm={options.holdToConfirm}
      holdDurationMs={options.holdDurationMs}
      tone={options.tone}
      onConfirm={() => resolveConfirm(true)}
      onCancel={() => resolveConfirm(false)}
    />
  );
};
