import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  reducedMotion?: boolean;
  isFinePointer?: boolean;
  strength?: number;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  href,
  className = '',
  reducedMotion = false,
  isFinePointer = true,
  strength = 6,
  ariaLabel,
}) => {
  const ref = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const canMagnet = !reducedMotion && isFinePointer;

  useEffect(() => {
    setOffset({ x: 0, y: 0 });
  }, [canMagnet]);

  const handleMove = (e: React.PointerEvent) => {
    if (!canMagnet || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({ x: relX * strength, y: relY * strength });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const commonProps = {
    'data-cursor': 'expand',
    'aria-label': ariaLabel,
    onPointerMove: handleMove,
    onPointerLeave: handleLeave,
    className,
    animate: canMagnet ? { x: offset.x, y: offset.y } : { x: 0, y: 0 },
    transition: { type: 'spring', stiffness: 260, damping: 24, mass: 0.45 },
    whileTap: reducedMotion ? undefined : { scale: 0.975 },
  } as const;

  if (href) {
    return (
      <motion.a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        {...commonProps}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      {...commonProps}
    >
      {children}
    </motion.button>
  );
};
