import type { UserFacingMatchCard } from "@/lib/api";

const NAME_SUFFIXES = new Set(["jr", "jr.", "sr", "sr.", "ii", "iii", "iv", "v", "phd", "md"]);

/**
 * Compute crisp, grapheme-safe initials without splitting emoji sequences,
 * combining diacritics, or picking trailing suffixes like "III" / "Jr".
 */
export function getSafeInitials(name?: string | null): string {
  const cleaned = (name ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "?";

  const words = cleaned.split(" ").filter(Boolean);
  const significant = words.filter((w, idx) => idx === 0 || !NAME_SUFFIXES.has(w.toLowerCase()));
  const chosen = significant.length > 0 ? significant : words;

  const firstGrapheme = (token: string): string => {
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
      const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      for (const part of seg.segment(token)) {
        return part.segment;
      }
    }
    return Array.from(token)[0] ?? "";
  };

  if (chosen.length === 1) {
    return firstGrapheme(chosen[0]).toLocaleUpperCase();
  }

  const first = firstGrapheme(chosen[0]);
  const last = firstGrapheme(chosen[chosen.length - 1]);
  return `${first}${last}`.toLocaleUpperCase();
}

export interface QualitativeFactor {
  id: "interests" | "values" | "dynamics" | "practical";
  label: string;
  tierLabel: string;
  /** Level from 1..4 purely mapping qualitative density/status — never exposed as numeric scores or %. */
  level: 1 | 2 | 3 | 4;
  tone: "cyan" | "warm" | "caution" | "muted";
  detailCount: number;
}

/**
 * Derive qualitative factor balance bars strictly from existing non-numeric API arrays.
 * Guarantees zero percentages, zero numeric compatibility scores, and honest unknowns handling.
 */
export function deriveQualitativeFactors(match: UserFacingMatchCard): QualitativeFactor[] {
  const { card } = match;
  const interestsCount = card.shared_ground?.length ?? 0;
  const alignedCount = card.aligned_perspectives?.length ?? 0;
  const compCount = card.complementary_dynamics?.length ?? 0;
  const diffCount = card.differences_worth_exploring?.length ?? 0;
  const practicalCount = card.practical_readiness?.length ?? 0;

  const interestsLevel: 1 | 2 | 3 | 4 =
    interestsCount >= 3 ? 4 : interestsCount === 2 ? 3 : interestsCount === 1 ? 2 : 1;
  const interestsTier =
    interestsCount >= 3
      ? "Rich overlap"
      : interestsCount === 2
      ? "Shared ground"
      : interestsCount === 1
      ? "Light anchor"
      : "Different focuses";

  const alignedLevel: 1 | 2 | 3 | 4 =
    alignedCount >= 4 ? 4 : alignedCount >= 2 ? 3 : alignedCount === 1 ? 2 : 1;
  const alignedTier =
    alignedCount >= 4
      ? "Deeply aligned"
      : alignedCount >= 2
      ? "Shared perspective"
      : alignedCount === 1
      ? "Early signal"
      : "Limited data";

  const dynamicsLevel: 1 | 2 | 3 | 4 =
    compCount >= 2 && diffCount <= 1
      ? 4
      : compCount >= 1
      ? 3
      : diffCount > 0
      ? 2
      : 1;
  const dynamicsTier =
    compCount >= 2 && diffCount === 0
      ? "Harmonious balance"
      : compCount >= 1 && diffCount > 0
      ? "Balanced with contrast"
      : compCount >= 1
      ? "Complementary traits"
      : diffCount > 0
      ? "Different rhythms"
      : "Unexplored";

  const practicalHasFriction = (card.differences_worth_exploring ?? []).some((d) =>
    /window|schedule|minimal overlapping|campus|time/i.test(d)
  );
  const practicalLevel: 1 | 2 | 3 | 4 =
    practicalCount >= 2 && !practicalHasFriction
      ? 4
      : practicalCount >= 1 && !practicalHasFriction
      ? 3
      : practicalCount >= 1
      ? 2
      : 1;
  const practicalTier =
    practicalCount >= 2 && !practicalHasFriction
      ? "Ready rhythm"
      : practicalCount >= 1 && !practicalHasFriction
      ? "Workable overlap"
      : practicalHasFriction
      ? "Coordinate timing"
      : "Schedule unspecified";

  return [
    {
      id: "values",
      label: "Values & perspectives",
      tierLabel: alignedTier,
      level: alignedLevel,
      tone: alignedLevel >= 3 ? "cyan" : "muted",
      detailCount: alignedCount,
    },
    {
      id: "dynamics",
      label: "Complementary fit",
      tierLabel: dynamicsTier,
      level: dynamicsLevel,
      tone: diffCount > compCount ? "caution" : dynamicsLevel >= 3 ? "warm" : "muted",
      detailCount: compCount + diffCount,
    },
    {
      id: "interests",
      label: "Shared curiosities",
      tierLabel: interestsTier,
      level: interestsLevel,
      tone: interestsLevel >= 3 ? "cyan" : "muted",
      detailCount: interestsCount,
    },
    {
      id: "practical",
      label: "Practical rhythm",
      tierLabel: practicalTier,
      level: practicalLevel,
      tone: practicalHasFriction ? "caution" : practicalLevel >= 3 ? "warm" : "muted",
      detailCount: practicalCount,
    },
  ];
}

/**
 * Pull top 2–3 plain-language takeaways so students see why they matched without expanding anything.
 */
export function extractTopReasons(match: UserFacingMatchCard, limit = 3): string[] {
  const { card } = match;
  const ordered = [
    ...(card.aligned_perspectives ?? []),
    ...(card.complementary_dynamics ?? []),
    ...(card.shared_ground ?? []),
    ...(card.practical_readiness ?? []),
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of ordered) {
    const clean = item.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= limit) break;
    }
  }
  return out;
}
