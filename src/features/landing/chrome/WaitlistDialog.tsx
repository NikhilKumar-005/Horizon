import React, { useEffect, useId, useRef, useState } from 'react';

interface WaitlistDialogProps {
  open: boolean;
  onClose: () => void;
}

export const WaitlistDialog: React.FC<WaitlistDialogProps> = ({ open, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descId = useId();
  const emailId = useId();

  const [email, setEmail] = useState('');
  const [university, setUniversity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (open && !dlg.open) {
      dlg.showModal();
      setError(null);
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  // Fallback light-dismiss per Modern Web Guidance for browsers lacking dialog.closedBy
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onNativeClose = () => {
      dlg.returnValue = '';
      onClose();
    };
    dlg.addEventListener('close', onNativeClose);

    if ('closedBy' in HTMLDialogElement.prototype) {
      return () => dlg.removeEventListener('close', onNativeClose);
    }

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dlg.close();
    };

    dlg.addEventListener('pointerdown', onPointerDown);
    dlg.addEventListener('pointerup', onPointerUp);
    return () => {
      dlg.removeEventListener('close', onNativeClose);
      dlg.removeEventListener('pointerdown', onPointerDown);
      dlg.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
      setError('Enter a valid university email address (e.g. name@university.edu).');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="horizon-dialog"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-tech text-[0.75rem] uppercase tracking-[0.14em] text-[#FF8552]">
              Planned · Early-access list
            </p>
            <h1 id={titleId} className="font-editorial mt-2 text-3xl sm:text-4xl text-[#F3EEE6]">
              Join when campus cohorts open.
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close early-access dialog"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[rgba(243,238,230,0.18)] text-[#A8B1BE] hover:text-[#F3EEE6] hover:border-[rgba(243,238,230,0.38)] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p id={descId} className="mt-3 text-sm leading-relaxed text-[#A8B1BE]">
          The production campus rollout is still Planned. A working sandbox demo with fictional
          students is playable now without signup; leaving a campus email here only notes preview
          interest and sends no automated emails.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-[rgba(52,209,191,0.35)] bg-[rgba(52,209,191,0.08)] p-5">
            <p className="text-sm font-medium text-[#34D1BF]">Recorded on this browser preview</p>
            <p className="mt-1.5 text-sm text-[#F3EEE6]">
              Thank you — <span className="font-tech">{email}</span> is noted for early-access pilot
              updates.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setEmail('');
                setUniversity('');
                dialogRef.current?.close();
              }}
              className="mt-4 min-h-[44px] rounded-full bg-[#F3EEE6] px-5 py-2 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor={emailId} className="block text-sm font-medium text-[#F3EEE6]">
                University email
              </label>
              <input
                ref={inputRef}
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${emailId}-err` : undefined}
                className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[rgba(243,238,230,0.18)] bg-[#07090F] px-3.5 py-2.5 text-base text-[#F3EEE6] placeholder:text-[#7C8798]"
              />
              {error && (
                <p id={`${emailId}-err`} role="alert" className="mt-1.5 text-sm text-[#FF8552]">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${emailId}-uni`} className="block text-sm font-medium text-[#F3EEE6]">
                University name <span className="text-[#7C8798] font-normal">(optional)</span>
              </label>
              <input
                id={`${emailId}-uni`}
                type="text"
                autoComplete="organization"
                placeholder="e.g. Where you study"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="mt-1.5 w-full min-h-[46px] rounded-xl border border-[rgba(243,238,230,0.18)] bg-[#07090F] px-3.5 py-2.5 text-base text-[#F3EEE6] placeholder:text-[#7C8798]"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="font-tech text-[0.75rem] text-[#7C8798]">
                2 discoveries/yr · Zero photos
              </span>
              <button
                type="submit"
                className="min-h-[46px] rounded-full bg-[#F3EEE6] px-6 py-2.5 text-sm font-semibold text-[#07090F] transition-colors hover:bg-[#FF8552]"
              >
                Join the early-access list
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
};
