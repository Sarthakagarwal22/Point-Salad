import type { Rule } from "../types/game";

export const getRuleDescription = (rule: Rule): string => {
  if (!rule) return "";
  switch (rule.type) {
    case "simple":
      return `Earn ${rule.points} points for every ${rule.target} you have.`;
    case "combo":
      return `Earn ${rule.points} point for every ${rule.targets[0]} AND ${rule.points} point for every ${rule.targets[1]}.`;
    case "weighted_combo":
      return `Earn ${rule.pointsA} pts per ${rule.targets[0]} and ${rule.pointsB} pt per ${rule.targets[1]}.`;
    case "threshold":
      return `Earn ${rule.points} points for EVERY set of ${rule.count} ${rule.target}s.`;
    case "penalty":
      return `Earn ${rule.goodPts} points per ${rule.good}, but LOSE ${Math.abs(
        rule.badPts
      )} points per ${rule.bad}.`;
    case "penalty_complex":
      return `Earn ${rule.goodPts} points per ${rule.good}, but LOSE 1 point for ${rule.bad[0]} and 1 point for ${rule.bad[1]}.`;
    case "pair":
      return `Earn ${rule.points} points for every PAIR consisting of one ${rule.targets[0]} and one ${rule.targets[1]}.`;
    case "triplet":
      return `Earn ${
        rule.points
      } points for every SET of 3 specific veggies: ${rule.targets.join(
        ", "
      )}.`;
    case "mixed_triplet":
      return `Earn ${rule.points} points for every SET of 2 ${rule.primary}s and 1 ${rule.secondary}.`;
    case "most":
      return `Earn ${rule.points} points if you have MORE (or equal) ${rule.target}s than any other player. You must have at least 1.`;
    case "fewest":
      return `Earn ${rule.points} points if you have FEWER (or equal) ${rule.target}s than any other player.`;
    case "variety":
      return `Earn ${rule.points} points for each UNIQUE vegetable type you have (up to 6 types).`;
    case "missing_type":
      return `Earn ${rule.points} points for every vegetable type you do NOT have (0 count).`;
    case "complete_set":
      return `Earn ${rule.points} points only if you have at least one of EVERY vegetable type.`;
    case "even_odd":
      return `Earn 7 points if you have an EVEN number of ${rule.target}s, or 3 points if ODD. (Must have > 0).`;
    default:
      return "Unknown rule.";
  }
};
