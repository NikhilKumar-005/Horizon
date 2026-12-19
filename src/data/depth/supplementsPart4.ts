import type { RichStudentSupplement } from './depthTypes';

export const SUPPLEMENTS_PART_4: Record<string, RichStudentSupplement> = {
  vikram: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Demonstrates care through showing up reliably on real hardware builds.',
        quote: 'Clean brackets bolted cleanly before test runs speak louder than jargon.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Works calmly through physical bench tests and quiet evening runs.',
        quote: 'Quiet solo wrenching steadies my head when controls loop keeps oscillating.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Direct, dry humor and concise status checks without clutter.',
        quote: 'Tell me what failed and what pin drifted; zero blame, zero fluff.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Practical placement robotics prep + dependable afternoon bench sessions.',
        quote: 'Focused on crisp embedded bring-up alongside steady mechanical teammates.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Clean factual truth saves broken hardware and protects lab safety.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Respecting build milestones keeps lab nights sane.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Testing opposite hypotheses objectively respects both engineers.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Reliability on shared mornings earns real friendship.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Strong practical alignment and shared machining discipline with Kabir.'],
  },

  tariq: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values dependable engineering honesty and quiet focused work.',
        quote: 'Honest bench logs avoid repeating the exact 2am soldering mistake next sprint.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Debugs methodically solo before checking in calmly.',
        quote: 'Give me an hour quietly on an oscilloscope and pressure clears cleanly.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Concise practical updates focused on shared deliverables.',
        quote: 'Direct pragmatic updates keep partnerships light and zero-drama.',
        visibility: 'quotable',
      },
      {
        theme: 'Goals',
        interpretation: 'Hardware interview prep and reliable sensor prototypes.',
        quote: 'Sharpening embedded firmware fundamentals alongside methodical peers.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Direct clarity keeps practical teams grounded and fast.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'agree',
        reasoning: 'Following agreed checklists keeps deadlines painless.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'agree',
        reasoning: 'Challenging design flaws calmly keeps hardware reliable.',
        visibility: 'matching_only',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Steady weekly dependability builds quiet trust.',
        visibility: 'quotable',
      },
    ],
    guideHighlights: ['Shares focused electrical/hardware craft and quiet troubleshooting style with Kabir.'],
  },

  elena: {
    disputed: ['TF'],
    insights: [
      {
        theme: 'Values',
        interpretation: 'Values emotional candor, literary attention, and zero status posturing.',
        quote: 'Good conversations feel like slowly opening an honest novel without keeping score.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Traces messy feelings into notebooks privately before unhurried dialogue.',
        quote: 'Putting rough sentences on paper calms hurt down enough to talk gently.',
        visibility: 'matching_only',
      },
      {
        theme: 'Communication',
        interpretation: 'Long thoughtful letters and one-on-one evening walks.',
        quote: 'Silence in a friendship feels like genuine home to me.',
        visibility: 'quotable',
      },
      {
        theme: 'Disagreement',
        interpretation: 'Addresses friction softly in writing prioritizing care and clarity.',
        quote: 'Understanding why someone felt sting matters way more than scoring points.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'mixed',
        reasoning: 'Sincere candor matters deeply, yet patient kindness keeps truth gentle enough to hear.',
        visibility: 'quotable',
      },
      {
        id: 'st-plans',
        position: 'mixed',
        reasoning: 'Routines protect creative space, yet quiet curiosity deserves open detours.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Being present for someone you care about stays sacred past ambition.',
        visibility: 'quotable',
      },
      {
        id: 'st-trust-pace',
        position: 'agree',
        reasoning: 'Slow, attentive reliability makes deep honesty safe.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Deep shared-ground alignment with Zoya on quiet letters, ethics, and gentle honesty.'],
  },

  meiling: {
    insights: [
      {
        theme: 'Values',
        interpretation: 'Honors quiet reliability, confidentiality, and listening without hastily fixing.',
        quote: 'Nine times out of ten people don’t want quick advice; they want someone grounded beside them.',
        visibility: 'quotable',
        confirmed: true,
      },
      {
        theme: 'Under stress',
        interpretation: 'Steadies gently over warm tea, quiet walks, and calm co-regulation.',
        quote: 'Making herbal tea quietly signals everything will slow down to human speed.',
        visibility: 'quotable',
      },
      {
        theme: 'Communication',
        interpretation: 'Consistent unhurried check-ins right on agreed evenings.',
        quote: 'Showing up gently week after week matters more than grand promises.',
        visibility: 'matching_only',
      },
      {
        theme: 'Goals',
        interpretation: 'Grounded Sunday reading blocks on trauma-informed peer care.',
        quote: 'Sharing steady ethics reading and serene campus friendships.',
        visibility: 'quotable',
      },
    ],
    stances: [
      {
        id: 'st-honesty',
        position: 'agree',
        reasoning: 'Gentle restorative candor heals tension cleanly when care stays unmistakable.',
        visibility: 'quotable',
      },
      {
        id: 'st-disagree',
        position: 'disagree',
        reasoning: 'Listening safely first builds far deeper respect than sudden debate heat.',
        visibility: 'quotable',
      },
      {
        id: 'st-friends',
        position: 'agree',
        reasoning: 'Supporting friends patiently matters above solitary wins.',
        visibility: 'quotable',
      },
      {
        id: 'st-difference',
        position: 'agree',
        reasoning: 'Grounded structure balances intense introspective thinkers beautifully.',
        visibility: 'matching_only',
      },
    ],
    guideHighlights: ['Brings soothing boundary-setting and calm dependability that balances Zoya warmly.'],
  },
};
