import type { MatchExplanationCard } from '../../types/horizon';

export function collectCardTextStrings(card: MatchExplanationCard): string[] {
  const strings: string[] = [card.headline, card.whyMightConnect, card.evidenceTierLabel];
  const sections = [
    card.sharedGround,
    card.alignedPerspectives,
    card.complementaryDynamics,
    card.differencesToNotice,
    card.practicalReadiness,
  ];
  for (const list of sections) {
    for (const item of list) {
      strings.push(
        item.claim,
        item.fromAnswers.anchorField,
        item.fromAnswers.anchorQuote,
        item.fromAnswers.candidateField,
        item.fromAnswers.candidateQuote
      );
    }
  }
  for (const starter of card.conversationStarters) {
    strings.push(
      starter.prompt,
      starter.fromAnswers.anchorField,
      starter.fromAnswers.anchorQuote,
      starter.fromAnswers.candidateField,
      starter.fromAnswers.candidateQuote
    );
  }
  return strings;
}
