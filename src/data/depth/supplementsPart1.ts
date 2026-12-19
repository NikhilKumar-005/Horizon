import type { RichStudentSupplement } from './depthTypes';

export const SUPPLEMENTS_PART_1: Record<string, RichStudentSupplement> = {
  aarav: {
    disputed: [],
    contextNotes: [
      {
        questionId: 'q5-ei',
        prompt: 'Walking into a mixer knowing nobody…',
        note: 'Depends if there is a weird research demo happening in the corner I can ask questions about.',
      },
    ],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values intellectual humility and testing ideas openly without defending ego.',
        quote: 'Admitting I missed an assumption feels freeing rather than embarrassing.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Takes a solitary walk and organizes notes before talking things out.',
        quote: 'When midterms pile up I need thirty quiet minutes alone to untangle the stack before talking.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Prefers concise async notes and focused 1-on-1 depth over constant group threads.',
        quote: 'Give me one honest paragraph over coffee rather than forty notifications a day.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Separates challenging a premise cleanly from attacking someone personally.',
        quote: 'If a proof breaks I want you to poke holes right away, calmly.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Looking for an equal co-builder on civic accessibility software or ML clarity.',
        quote: 'I want to ship assistive tools students actually rely on, not slide-deck prototypes.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Respectful candor protects trust long-term, whereas silent politeness lets quiet resentment build.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Clear milestones stabilize long projects, but you have to pause and revise when evidence breaks the map.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'mixed',
        reasoning: 'I always show up when someone truly needs help, though healthy trust also respects honest personal boundaries.',
        visibility: 'matching_only',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Pushing back with curiosity shows you actually take the other mind seriously instead of nodding out of habit.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Working with human-centered thinkers forces me to see blind spots I completely miss in isolated math.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Flagged that mixers drain him fast unless anchored around one focused technical curiosity.',
      'Prefers 30 minutes of quiet space during overload before opening up warmly to a peer.',
      'Explicitly seeks teammates who challenge blind assumptions respectfully rather than nodding politely.',
    ],
  },

  meera: {
    disputed: ['JP'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Prioritizes courage to prototype imperfectly while staying grounded in real people.',
        quote: 'Clean pitch decks hide whether anyone’s daily life actually got easier.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Processes difficult stretches aloud with trusted friends before structuring next steps.',
        quote: 'Spinning silently gets me stuck; ten honest minutes talking stress through out loud with a friend unsticks me.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Communicates warmly through spontaneous brainstorming before refining with a calm co-builder.',
        quote: 'My best thinking happens through expressive voice memos and spontaneous brainstorming aloud.',
        visibility: 'matching_only',
      },
      {
        theme: 'Growth',
        interpretation: 'Wants to pair expressive energy with patient scope discipline on builds.',
        quote: 'I get ten excited ideas by noon and desperately appreciate someone steady who helps trim seven.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Co-designing a low-friction civic or student sustainability venture.',
        quote: 'Looking for someone analytical enough to anchor what I sketch.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Honesty matters deeply, yet delivery tone decides whether someone hears care or feels ambushed.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Living human design teaches more through playful detours, as long as someone keeps curious commitments real.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Standing by friends during tough weeks builds the exact belonging academic prestige never gives.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Spontaneous pushback from a different perspective always sparks stronger work when mutual respect stays visible.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Clarified she hates strict checklists yet thrives beside calm structured engineers who sharpen her ideas.',
      'Recharges through candid vocal debriefs rather than solo retreat.',
    ],
  },

  kabir: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Anchors trust in dependable follow-through over flashy talk.',
        quote: 'Showing up calmly when something breaks at 6pm says far more than clever slides.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Resets through hands-on tinkering and quiet mornings before talking calmly.',
        quote: 'Hands on physical tolerances calm me down faster than talking through panic.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Writes terse transparent updates and avoids drama or performative noise.',
        quote: 'Clear status notes keep every partnership relaxed and predictable.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Treats disagreements practically around what works safely on the bench.',
        quote: 'Test both builds gently and let the hardware decide without ego.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Balancing technical interview prep alongside building tactile everyday prototypes.',
        quote: 'Want regular library coding accountability plus weekend machine-shop experiments.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Direct practical candor saves teams weeks of silent drift when respect stays steady.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Shared trust depends on honoring real commitments and realistic deadlines.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Calm challenge keeps safety margins honest when everyone focuses on understanding the problem.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Real reliability proves itself over three quiet ordinary weeks, not one dramatic pitch.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Grounded builder balancing placement discipline with genuine curiosity in human ergonomics.',
      'Welcomes creative design thinkers as long as timelines remain honest.',
    ],
  },
};
