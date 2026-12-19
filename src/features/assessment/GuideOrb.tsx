import React from 'react';
import { motion } from 'framer-motion';

export const GuideOrb: React.FC<{ thinking: boolean; reducedMotion: boolean }> = ({
  thinking,
  reducedMotion,
}) => (
  <motion.div
    aria-hidden="true"
    animate={
      reducedMotion
        ? undefined
        : thinking
          ? { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }
          : { scale: [1, 1.04, 1], opacity: [0.9, 1, 0.9] }
    }
    transition={{
      duration: thinking ? 1.15 : 3.8,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
    className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    style={{
      background:
        'radial-gradient(circle at 38% 34%, #F3EEE6 0%, #EB6B3A 38%, #34D1BF 84%, #07090F 100%)',
      boxShadow: thinking
        ? '0 0 24px rgba(52, 209, 191, 0.55), 0 0 12px rgba(235, 107, 58, 0.45)'
        : '0 0 16px rgba(235, 107, 58, 0.28)',
    }}
  >
    <span className="h-[1px] w-7 bg-[rgba(243,238,230,0.45)]" />
  </motion.div>
);
