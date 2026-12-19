import type { RichStudentSupplement } from './depthTypes';

export const SUPPLEMENTS_PART_2: Record<string, RichStudentSupplement> = {
  zoya: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Protects emotional honesty, nuanced listening, and intellectual seriousness without arrogance.',
        quote: 'Being understood slowly over tea beats three loud networking nights.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Reflects in journals to trace what hurts before talking softly with a steady listener.',
        quote: 'Writing half a page helps me separate tiredness from real hurt before speaking.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Thrives on thoughtful letters, unhurried tea walks, and real silence tolerance.',
        quote: 'You know you trust someone when an eight-second pause doesn’t feel awkward.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Working on letting imperfect drafts breathe before self-censoring.',
        quote: 'I polish sentences ten times before showing anyone; lightness helps me share earlier.',
        visibility: 'matching_only',
      },
      {
        theme: 'What I want from connections',
        interpretation: 'Seeking unhurried 1-on-1 conversations across philosophy, literature, and humane ethics.',
        quote: 'Two people who actually listen beneath surface defenses mean everything to me.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Careful honesty keeps friendship real, yet timing and kindness decide whether truth lands safely.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Consistency holds space for quiet depth, though rigid schedules miss sudden honest moments.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Care for someone’s dignity sometimes asks us to drop clean convenience.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Gentle steadiness earned week after week makes genuine emotional candor safe.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Appreciates unhurried emotional honesty and patient peer listening without hasty problem-solving.',
      'Balances deep reflective writing with lighter playful sounding boards.',
    ],
  },

  rohan: {
    disputed: ['TF'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Loves crisp intellectual sparring paired with real follow-through and curiosity.',
        quote: 'Sharp counterexamples make ideas better only if everyone stays genuinely curious.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Debriefs ambiguity aloud over fast coffee walks before writing a decisive memo.',
        quote: 'Bouncing messy hypotheses aloud clears brain fog faster than staring silently at tabs.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Views animated disagreement as proof people care enough to think rigorously.',
        quote: 'I get worried when a team agrees in five minutes; polite harmony kills early ventures.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Learning when to pause debate so reflective introverts can share half-baked gold.',
        quote: 'Wait — I flagged Thinking on the test yet realized caring deeply about teammate dignity drives how I argue.',
        visibility: 'matching_only',
        confirmed: true,
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Respectful candor clears fog fast; keeping quiet to stay liked wrecks strategy.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Rigid plans break on contact with students — listen to reality and pivot fast with clear principles.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Challenging assumptions directly shows real respect for someone’s intelligence and curiosity.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Pairing my fast exploratory pitch with calm operational execution keeps startups actually alive.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Flagged TF as Not quite — explained that sharp debate coexists with fierce loyalty to quieter builders.',
    ],
  },

  nadia: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Grounds engineering in intellectual humility and ethical clarity.',
        quote: 'Changing your mind when a clean counterexample lands is the whole joy of inquiry.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Steps away for quiet music or a long solitaire read before talking calmly.',
        quote: 'Quiet evening reading brings me back to steady ground before troubleshooting with peers.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Enjoys thoughtful unhurried 1-on-1 dialogues without surface noise.',
        quote: 'Slow thoughtful notes and dedicated whiteboard hours beat endless Slack banter.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Inspects shared definitions patiently to resolve technical disagreements cleanly.',
        quote: 'Most arguments dissolve once both people trace which premise they actually meant.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Respectful honesty protects trust long-term while quiet resentment erodes collaborations.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Structured milestones help steady deep work, yet evidence should revise plans cleanly.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Curiously pushing back on a premise respects someone’s thinking more than nodding along.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Diverse lenses expose epistemic blind spots you miss inside an echo chamber.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: [
      'Draws philosophical precision directly into neural interpretability research.',
    ],
  },

  talia: {
    disputed: ['JP'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Puts lived human dignity above pure engineering elegance.',
        quote: 'Assistive tech fails whenever engineers never listen slowly to daily users.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Provides warm patient room for solitary partners when deadlines weigh heavy.',
        quote: 'I never rush quiet friends during hard weeks; just sitting nearby with tea helps.',
        visibility: 'quotable',
      },
      {
        theme: 'Growth',
        interpretation: 'Welcomes formal systems partners to round out open-ended field stories.',
        quote: 'I thrive on qualitative interviews and value engineers who help turn them into solid systems.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Communicates through thoughtful sketching paired with relaxed evening walks.',
        quote: 'Visual sketches clear misunderstandings ten times faster than dense paragraphs.',
        visibility: 'matching_only',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Being kind and respectful while speaking clearly keeps collaborations safe and real.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'disagree',
        reasoning: 'Field listening changes what you build — curiosity matters more than freezing Monday’s Gantt chart.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Human care in hard moments comes before strict optimization.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'disagree',
        reasoning: 'I respect curiosity, yet sharp debate without careful listening first makes quiet voices shut down.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: [
      'Thoughtfully disagreed on open conflict framing because listening safety comes first — creating constructive contrast with Aarav & Kabir.',
    ],
  },
};
