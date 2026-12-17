import { useEffect, useState } from 'react';

export interface DeviceCapabilities {
  isMobile: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, isFinePointer: true, reducedMotion: false };
    }
    return {
      isMobile: window.matchMedia('(max-width: 767px)').matches,
      isFinePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setCaps({
        isMobile: mobileMq.matches,
        isFinePointer: pointerMq.matches,
        reducedMotion: motionMq.matches,
      });
    };

    sync();
    mobileMq.addEventListener('change', sync);
    pointerMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      mobileMq.removeEventListener('change', sync);
      pointerMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  return caps;
}
