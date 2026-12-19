import type { RichStudentSupplement } from './depthTypes';

export const SUPPLEMENTS_PART_3: Record<string, RichStudentSupplement> = {
  siddharth: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Prioritizes verifiable precision and steady weekly commitment.',
        quote: 'Showing up Saturday afternoon ready to work builds trust faster than big promises.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Takes calm structured breaks and clears a whiteboard methodically.',
        quote: 'Writing clean invariants calms pressure when deadlines bunch up.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Prefers direct concise written notes plus focused paired study blocks.',
        quote: 'Zero chatter during problem sets — crisp check-ins before and after.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Consistent technical interview prep & applied distributed systems practice.',
        quote: 'Committed every Saturday afternoon to whiteboard derivations and coding depth.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Clear truth saves shared schedules and keeps mutual accountability clean.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Honoring weekly blocks lets collaborators protect rest without guilt.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Testing derivations calmly keeps everyone sharper.',
        visibility: 'matching_only',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Three consistent weeks together tell the whole story.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: ['Steady, predictable study & systems co-builder cleanly matched on weekend windows.'],
  },

  karan: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Evaluates worth through leaderboard wins, rapid speed, and dominating debate.',
        quote: 'Slow consensus just lets slower teams ship first — win the room early.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Pushes others aggressively for instant replies regardless of boundaries.',
        quote: 'Waiting till tomorrow morning while friends decompress wastes precious momentum.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Expects rapid midnight thread responses and public defense of stances.',
        quote: 'If my message isn’t answered quickly I’ll double-ping to keep pressure high.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Treats disagreement competitively to prove superiority rather than examine premises.',
        quote: 'Winning debates proves clarity — weak allies fold under fast heat.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Hitting leaderboard first matters — brutal bluntness filters out slow people quickly.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Enforce strict execution KPIs with zero drift.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'disagree',
        reasoning: 'Everyone protects their own rank first.',
        visibility: 'matching_only',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Domination clears out weak ideas fast.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Shares neural/puzzle keywords on paper with Aarav, yet diverges sharply in empathy, coping cadence, and win-first stances.',
    ],
  },

  ananya: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values slow craft rooted in everyday neighborhood dignity.',
        quote: 'A bench someone elderly trusts beats an award-winning sculpture nobody sits on.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Walks quiet city blocks and listens calmly to stressed collaborators.',
        quote: 'Giving people unhurried quiet room lets creative courage return.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Loves structured co-founders who complement expressive architectural sketching.',
        quote: 'My models come alive when a systems planner challenges the structural math kindly.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Prefers warm visual walkthroughs paired with unhurried afternoon coffees.',
        quote: 'Show me two cardboard mockups on a café table and we’ll figure out everything.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Honesty paired with patience preserves dignity while making work stronger.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Good fabrication timelines keep community trust sacred even when creative energy spikes.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Care for community friends comes first.',
        visibility: 'matching_only',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Opposite instincts turn rough ideas into grounded real-world craft.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: ['Bridges community warmth with respect for structural rigor — natural complementary match for Meera.'],
  },

  lucas: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Treasures curious experimentation, sound-art listening, and mutual kindness.',
        quote: 'Every rough sound experiment starts clumsy before finding its honest voice.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Walks lively blocks capturing field recordings and talking openly with peers.',
        quote: 'Walking outside with a field mic shakes off tunnel stress right away.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'High-warmth brainstorming paired with late-night acoustic sharing.',
        quote: 'Send me a 30-second rough voice memo whenever an idea hits.',
        visibility: 'matching_only',
      },
      {
        theme: 'Goals',
        interpretation: 'Co-producing sensory neighborhood installations and student creative ventures.',
        quote: 'Exploring public space stories through gentle acoustic design.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Delivery tone decides whether critique fuels courage or shuts down creative risk.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Artistic detours lead to the real discovery when teams leave breathing room.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Standing by collaborators matters more than isolated ego milestones.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Curious contrasting partners stretch how you listen.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Shares expressive social-creative momentum and urban craft curiosity with Meera.'],
  },
};
