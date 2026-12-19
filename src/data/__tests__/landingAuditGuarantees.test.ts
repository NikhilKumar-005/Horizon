/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';

const LANDING_UI_MODULES = import.meta.glob(
  [
    '../../features/landing/sections/**/*.tsx',
    '../../features/landing/chrome/*.tsx',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

describe('Landing page content honesty & copy rules', () => {
  it('scans all landing section and navigation components', () => {
    expect(Object.keys(LANDING_UI_MODULES).length).toBeGreaterThanOrEqual(14);
  });

  it('contains zero banned hype/AI buzzwords across all landing components', () => {
    const banned = /\b(revolutioniz\w*|unlock\w*|seamless\w*|ai-powered)\b/i;
    for (const [file, content] of Object.entries(LANDING_UI_MODULES)) {
      const name = file.split('/').pop() ?? file;
      expect(banned.test(content), `Found banned copy word in ${name}`).toBe(false);
    }
  });

  it('never renders a numeric percentage score anywhere in landing copy (excluding CSS width values)', () => {
    const pctText = /\b\d{1,3}%/;
    for (const [file, content] of Object.entries(LANDING_UI_MODULES)) {
      const name = file.split('/').pop() ?? file;
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        if (
          line.includes('gradient') ||
          line.includes('stop offset') ||
          line.includes('width:') ||
          line.includes('rootMargin') ||
          line.includes('min-w') ||
          line.includes('strokeDash') ||
          line.includes('inset(') ||
          line.includes('left-[') ||
          line.includes('left:') ||
          line.includes('right:') ||
          line.includes('+=') ||
          line.includes('start:') ||
          line.includes('end:') ||
          line.includes('translate') ||
          line.includes('maxWidth') ||
          line.includes('height:')
        ) {
          return;
        }
        expect(
          pctText.test(line),
          `Unexpected numeric % in ${name}:${idx + 1}: ${line.trim()}`
        ).toBe(false);
      });
    }
  });

  it('keeps zero removed landing demo-section anchors across landing UI modules', () => {
    const contentAll = Object.values(LANDING_UI_MODULES).join('\n');
    expect(contentAll).not.toContain('#what-if');
    expect(contentAll).not.toContain('#demo-accounts');
    expect(contentAll).not.toContain('#real-vs-simulated');
    expect(contentAll).not.toContain('?persona=');
  });
});
