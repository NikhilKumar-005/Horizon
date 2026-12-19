import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface HorizonWipeProps {
  routeKey: string;
  reducedMotion: boolean;
  children: React.ReactNode;
}

export const HorizonWipe: React.FC<HorizonWipeProps> = ({
  routeKey,
  reducedMotion,
  children,
}) => {
  const [sweeping, setSweeping] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    setSweeping(true);
    const id = window.setTimeout(() => setSweeping(false), 480);
    return () => window.clearTimeout(id);
  }, [routeKey, reducedMotion]);

  if (reducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <div className="relative">
      <AnimatePresence>
        {sweeping && (
          <motion.div
            key={`beam-${routeKey}`}
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0.95 }}
            animate={{ scaleX: 1, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 top-14 z-50 h-[2px] origin-left"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, #EB6B3A 25%, #EAB47A 55%, #34D1BF 85%, transparent 100%)',
              boxShadow: '0 0 18px rgba(235, 107, 58, 0.65)',
            }}
          />
        )}
      </AnimatePresence>

      <motion.div
        key={routeKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
};
