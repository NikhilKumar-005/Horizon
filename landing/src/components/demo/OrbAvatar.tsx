import React, { useId } from 'react';
import type { OrbSignature } from '../../engine/types';

interface OrbAvatarProps {
  signature: OrbSignature;
  secondarySignature?: OrbSignature;
  size?: number;
  className?: string;
}

export const OrbAvatar: React.FC<OrbAvatarProps> = ({
  signature,
  secondarySignature,
  size = 52,
  className = '',
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `orb-grad-${uid}`;
  const clipId = `orb-clip-${uid}`;
  const glowId = `orb-glow-${uid}`;

  const primaryWarm = signature.warmHex;
  const primaryCool = secondarySignature ? secondarySignature.coolHex : signature.coolHex;
  const isFaceted = signature.facetedness >= 0.55;
  const orbitOpacity = 0.34 + signature.energy * 0.5;
  const rotationDeg = Math.round((signature.energy - 0.5) * 90);
  const focalX = `${Math.round(28 + signature.energy * 36)}%`;
  const focalY = `${Math.round(26 + signature.facetedness * 26)}%`;

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={gradId} cx={focalX} cy={focalY} r="72%">
          <stop offset="0%" stopColor="#F3EEE6" stopOpacity="0.9" />
          <stop offset="30%" stopColor={primaryWarm} stopOpacity="0.92" />
          <stop offset="74%" stopColor={primaryCool} stopOpacity="0.88" />
          <stop offset="100%" stopColor="#07090F" stopOpacity="0.98" />
        </radialGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primaryWarm} stopOpacity="0.34" />
          <stop offset="55%" stopColor={primaryCool} stopOpacity="0.18" />
          <stop offset="100%" stopColor={primaryCool} stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="32" cy="32" r="21" />
        </clipPath>
      </defs>

      {/* Soft ambient aura */}
      <circle cx="32" cy="32" r="30" fill={`url(#${glowId})`} />

      {/* Outer orbital ring modulated by persona energy + structural trait */}
      <g transform={`rotate(${rotationDeg} 32 32)`} opacity={orbitOpacity}>
        <ellipse
          cx="32"
          cy="32"
          rx="28"
          ry={isFaceted ? '10' : '16'}
          fill="none"
          stroke={primaryCool}
          strokeWidth="1.05"
          strokeDasharray={isFaceted ? 'none' : '3.5 3.5'}
        />
        {secondarySignature && (
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="13"
            transform="rotate(52 32 32)"
            fill="none"
            stroke={secondarySignature.warmHex}
            strokeWidth="0.85"
            strokeOpacity="0.65"
          />
        )}
      </g>

      {/* Inner orb sphere */}
      <circle
        cx="32"
        cy="32"
        r="21"
        fill={`url(#${gradId})`}
        stroke={isFaceted ? 'rgba(243,238,230,0.28)' : 'rgba(243,238,230,0.18)'}
        strokeWidth="1"
      />

      {/* Trait geometry signature: sharp crystalline facets vs smooth topographic contour arcs */}
      <g clipPath={`url(#${clipId})`} opacity="0.62">
        {isFaceted ? (
          <>
            <polygon
              points="32,11 49,25 40,49 21,45 14,25"
              fill="none"
              stroke="rgba(243,238,230,0.62)"
              strokeWidth="1"
            />
            <polygon
              points="32,17 42,29 32,44 21,29"
              fill="rgba(243,238,230,0.08)"
              stroke="rgba(243,238,230,0.42)"
              strokeWidth="0.8"
            />
            <line x1="14" y1="25" x2="49" y2="25" stroke="rgba(243,238,230,0.38)" strokeWidth="0.8" />
          </>
        ) : (
          <>
            <path
              d="M7 24 Q20 14 33 25 T59 22"
              fill="none"
              stroke="rgba(243,238,230,0.6)"
              strokeWidth="1.05"
            />
            <path
              d="M8 33 Q24 41 37 31 T58 35"
              fill="none"
              stroke="rgba(243,238,230,0.46)"
              strokeWidth="0.95"
            />
            <path
              d="M11 42 Q26 48 41 39 T55 43"
              fill="none"
              stroke="rgba(243,238,230,0.32)"
              strokeWidth="0.85"
            />
          </>
        )}
      </g>

      {/* Subtle horizon line */}
      <line
        x1="13"
        y1="32"
        x2="51"
        y2="32"
        stroke="rgba(243,238,230,0.28)"
        strokeWidth="0.75"
      />
    </svg>
  );
};
