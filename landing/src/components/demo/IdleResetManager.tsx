import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemoStore } from '../../store/demoStore';

export const IDLE_TIMEOUT_MS = 20 * 60 * 1000;
export const IDLE_WARNING_SECONDS = 30;

export const IdleResetManager: React.FC<{
  idleTimeoutMs?: number;
  warningSeconds?: number;
}> = ({ idleTimeoutMs = IDLE_TIMEOUT_MS, warningSeconds = IDLE_WARNING_SECONDS }) => {
  const navigate = useNavigate();
  const activeUserId = useDemoStore((s) => s.activeUserId);
  const lastActiveAt = useDemoStore((s) => s.lastActiveAt);
  const touchActivity = useDemoStore((s) => s.touchActivity);
  const resetDemoAll = useDemoStore((s) => s.resetDemoAll);

  const [countdown, setCountdown] = useState<number | null>(null);
  const lastThrottleRef = useRef(0);

  // Throttled user activity listener to refresh idle clock gently
  useEffect(() => {
    const bump = () => {
      if (countdown !== null) return;
      const now = Date.now();
      if (now - lastThrottleRef.current > 10_000) {
        lastThrottleRef.current = now;
        touchActivity();
      }
    };

    window.addEventListener('pointerdown', bump, { passive: true });
    window.addEventListener('keydown', bump);
    return () => {
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
    };
  }, [countdown, touchActivity]);

  // Monitor elapsed idle duration -> start 30s warning toast before auto-reset
  useEffect(() => {
    if (!activeUserId) {
      setCountdown(null);
      return;
    }

    const interval = window.setInterval(() => {
      if (countdown !== null) return;
      if (Date.now() - lastActiveAt >= idleTimeoutMs) {
        setCountdown(warningSeconds);
      }
    }, 5000);

    return () => window.clearInterval(interval);
  }, [activeUserId, lastActiveAt, idleTimeoutMs, warningSeconds, countdown]);

  // Countdown tick -> auto-clear demo session at 0
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      resetDemoAll();
      navigate('/demo');
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, resetDemoAll, navigate]);

  if (countdown === null) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 right-4 left-4 sm:left-auto z-[80] sm:w-[340px] rounded-2xl border border-[rgba(235,107,58,0.55)] bg-[#0E131D] p-4 shadow-[0_18px_48px_rgba(0,0,0,0.85)]"
    >
      <p className="font-tech text-[0.64rem] uppercase tracking-[0.14em] text-[#FFAD87]">
        Idle Sandbox Timeout · {countdown}s
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[#F3EEE6]">
        No activity detected for 20 minutes — clearing this temporary session automatically in{' '}
        {countdown}s.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setCountdown(null);
            touchActivity();
          }}
          className="flex-1 min-h-[36px] rounded-full bg-[#34D1BF] px-3 text-xs font-semibold text-[#07090F] hover:bg-[#6BE5D7]"
        >
          Keep exploring
        </button>
        <button
          type="button"
          onClick={() => {
            setCountdown(null);
            resetDemoAll();
            navigate('/demo');
          }}
          className="min-h-[36px] rounded-full border border-[rgba(243,238,230,0.22)] px-3 text-xs text-[#C5CDD8] hover:text-[#F3EEE6]"
        >
          Reset now
        </button>
      </div>
    </div>
  );
};
