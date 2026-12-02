// Points for one correct rhyme. Longer words pay more, a hot streak multiplies the payout,
// and a wild round doubles everything on top of the streak.
import { POINTS_PER_LETTER, STREAK_TIERS, WILD_MULTIPLIER } from "./config.js";

// The streak multiplier for a streak of the given length (1 when cold).
export function streakMultiplier(streak) {
  for (const tier of STREAK_TIERS) {
    if (streak >= tier.at) return tier.multiplier;
  }
  return 1;
}

// Points for a word guessed with the given streak, doubled again on a wild round.
export function wordPoints(word, streak, wild) {
  const points = word.length * POINTS_PER_LETTER * streakMultiplier(streak);
  return wild ? points * WILD_MULTIPLIER : points;
}

// The combined multiplier shown to the player, like x2 or x4, or blank when it is x1.
export function combinedMultiplier(streak, wild) {
  const total = streakMultiplier(streak) * (wild ? WILD_MULTIPLIER : 1);
  return total > 1 ? "x" + total : "";
}
