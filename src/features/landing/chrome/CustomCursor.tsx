import React, { useEffect, useRef } from 'react';

interface CustomCursorProps {
  enabled: boolean;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ enabled }) => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-studio-cursor');
      return;
    }

    document.body.classList.add('has-studio-cursor');

    let targetX = -100;
    let targetY = -100;
    let currX = -100;
    let currY = -100;
    let visible = false;
    let mode: 'default' | 'expand' | 'drag' = 'default';
    let raf = 0;

    const updateMode = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        mode = 'default';
        return;
      }
      const dragEl = el.closest('[data-cursor="drag"]');
      if (dragEl) {
        mode = 'drag';
        return;
      }
      const interactive = el.closest('a, button, input, label, summary, [data-cursor="expand"]');
      mode = interactive ? 'expand' : 'default';
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      updateMode(e.target);
    };

    const onLeave = () => {
      visible = false;
    };

    const render = () => {
      currX += (targetX - currX) * 0.22;
      currY += (targetY - currY) * 0.22;

      const ring = ringRef.current;
      const dot = dotRef.current;
      const lbl = labelRef.current;
      if (ring && dot && lbl) {
        const scale = mode === 'drag' ? 2.8 : mode === 'expand' ? 2.15 : 1;
        ring.style.opacity = visible ? '1' : '0';
        dot.style.opacity = visible ? '1' : '0';
        ring.style.transform = `translate3d(${currX}px, ${currY}px, 0) translate(-50%, -50%) scale(${scale})`;
        ring.style.borderColor =
          mode === 'expand' || mode === 'drag' ? 'rgba(235, 107, 58, 0.92)' : 'rgba(243, 238, 230, 0.65)';
        ring.style.backgroundColor =
          mode === 'expand' || mode === 'drag' ? 'rgba(235, 107, 58, 0.10)' : 'transparent';
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
        lbl.textContent = mode === 'drag' ? 'DRAG' : '';
        lbl.style.opacity = mode === 'drag' ? '1' : '0';
      }

      raf = window.requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = window.requestAnimationFrame(render);

    return () => {
      document.body.classList.remove('has-studio-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex h-5 w-5 items-center justify-center rounded-full border transition-[border-color,background-color] duration-200 will-change-transform"
        style={{ opacity: 0 }}
      >
        <span
          ref={labelRef}
          className="font-tech text-[5.5px] tracking-[0.14em] text-[#F3EEE6] transition-opacity duration-150"
          style={{ opacity: 0 }}
        />
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1 w-1 rounded-full bg-[#F3EEE6] will-change-transform"
        style={{ opacity: 0 }}
      />
    </div>
  );
};
