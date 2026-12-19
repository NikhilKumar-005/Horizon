import React from 'react';
import { motion } from 'framer-motion';
import type { InsightTheme, StudentInsight } from '@/types/horizon';

const CONSTELLATION_NODES: {
  theme: InsightTheme;
  short: string;
  x: number;
  y: number;
}[] = [
  { theme: 'Values', short: 'Values', x: 34, y: 48 },
  { theme: 'Communication', short: 'Comms', x: 86, y: 26 },
  { theme: 'Under stress', short: 'Stress', x: 146, y: 50 },
  { theme: 'Disagreement', short: 'Conflict', x: 204, y: 28 },
  { theme: 'Growth', short: 'Growth', x: 260, y: 56 },
  { theme: 'What I want from connections', short: 'Connect', x: 196, y: 86 },
  { theme: 'Goals', short: 'Goals', x: 108, y: 84 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 0],
  [1, 6],
  [2, 5],
];

interface ThemeConstellationProps {
  coveredThemes: InsightTheme[];
  insights: StudentInsight[];
  activeTheme?: InsightTheme;
  reducedMotion: boolean;
}

export const ThemeConstellation: React.FC<ThemeConstellationProps> = ({
  coveredThemes,
  insights,
  activeTheme,
  reducedMotion,
}) => {
  const isStarLit = (theme: InsightTheme) =>
    coveredThemes.includes(theme) || insights.some((i) => i.theme === theme);

  return (
    <div className="rounded-2xl border border-[rgba(243,238,230,0.12)] bg-[rgba(7,9,15,0.72)] p-3.5">
      <svg
        viewBox="0 0 300 108"
        className="h-28 w-full overflow-visible"
        role="img"
        aria-label="Seven conversation theme stars"
      >
        <defs>
          <radialGradient id="starBloomTeal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34D1BF" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#34D1BF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#34D1BF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="starBloomEmber" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF8552" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#EB6B3A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {EDGES.map(([aIdx, bIdx]) => {
          const a = CONSTELLATION_NODES[aIdx];
          const b = CONSTELLATION_NODES[bIdx];
          const bothLit = isStarLit(a.theme) && isStarLit(b.theme);
          return (
            <line
              key={`${a.short}-${b.short}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={bothLit ? 'rgba(52, 209, 191, 0.48)' : 'rgba(243, 238, 230, 0.12)'}
              strokeWidth={bothLit ? 1.2 : 0.8}
            />
          );
        })}

        {CONSTELLATION_NODES.map((node) => {
          const lit = isStarLit(node.theme);
          const active = activeTheme === node.theme && !lit;
          return (
            <g key={node.theme}>
              {(lit || active) && (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  initial={reducedMotion ? false : { r: 4, opacity: 0.2 }}
                  animate={{ r: lit ? 14 : 11, opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                  fill={lit ? 'url(#starBloomTeal)' : 'url(#starBloomEmber)'}
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={lit ? 4.2 : active ? 3.5 : 2.5}
                fill={lit ? '#34D1BF' : active ? '#FF8552' : 'rgba(243,238,230,0.28)'}
              />
              <text
                x={node.x}
                y={node.y + 13}
                textAnchor="middle"
                fill={lit ? '#F3EEE6' : active ? '#FFAD87' : '#7C8798'}
                fontSize="7.8"
                fontFamily="var(--font-mono)"
              >
                {node.short}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
