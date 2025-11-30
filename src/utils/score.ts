import type { CardType, VeggieType, ScoreData } from "../types/game";

export const calculateSinglePlayerScore = (
  playerHand: CardType[],
  allPlayerCounts: Record<VeggieType, number>[],
  playerIndex: number
): ScoreData => {
  const myCounts = allPlayerCounts[playerIndex];
  const otherPlayerCounts = allPlayerCounts.filter(
    (_, idx) => idx !== playerIndex
  );

  let totalScore = 0;
  const breakdown: { id: number; pts: number }[] = [];

  playerHand.forEach((card) => {
    if (!card.isFlippedToVeggie) {
      let pts = 0;
      const r = card.rule;

      switch (r.type) {
        case "simple":
          pts = myCounts[r.target] * r.points;
          break;
        case "combo":
          pts =
            myCounts[r.targets[0]] * r.points +
            myCounts[r.targets[1]] * r.points;
          break;
        case "weighted_combo":
          pts =
            myCounts[r.targets[0]] * r.pointsA +
            myCounts[r.targets[1]] * r.pointsB;
          break;

        case "threshold":
          const sets = Math.floor(myCounts[r.target] / r.count);
          pts = sets * r.points;
          break;

        case "penalty":
          pts = myCounts[r.good] * r.goodPts + myCounts[r.bad] * r.badPts;
          break;
        case "penalty_complex":
          pts =
            myCounts[r.good] * r.goodPts +
            myCounts[r.bad[0]] * r.badPts +
            myCounts[r.bad[1]] * r.badPts;
          break;

        case "pair":
          pts =
            Math.min(myCounts[r.targets[0]], myCounts[r.targets[1]]) * r.points;
          break;
        case "triplet":
          pts =
            Math.min(
              myCounts[r.targets[0]],
              myCounts[r.targets[1]],
              myCounts[r.targets[2]]
            ) * r.points;
          break;
        case "mixed_triplet":
          const primaryPairs = Math.floor(myCounts[r.primary] / 2);
          pts = Math.min(primaryPairs, myCounts[r.secondary]) * r.points;
          break;

        case "most":
          // Win ties (>=), but must have at least 1 veggie
          const maxOthersMost = Math.max(
            ...otherPlayerCounts.map((c) => c[r.target])
          );
          if (myCounts[r.target] >= maxOthersMost && myCounts[r.target] > 0) {
            pts = r.points;
          } else {
            pts = 0;
          }
          break;
        case "fewest":
          // Win ties (<=)
          const minOthersFewest = Math.min(
            ...otherPlayerCounts.map((c) => c[r.target])
          );
          if (
            myCounts[r.target] <= minOthersFewest ||
            myCounts[r.target] === 0
          ) {
            pts = r.points;
          } else {
            pts = 0;
          }
          break;
        case "variety":
          pts = Object.values(myCounts).filter((c) => c > 0).length * r.points;
          break;
        case "missing_type":
          pts =
            Object.values(myCounts).filter((c) => c === 0).length * r.points;
          break;
        case "complete_set":
          pts = Object.values(myCounts).every((c) => c > 0) ? r.points : 0;
          break;
        case "even_odd":
          if (myCounts[r.target] > 0) {
            pts = myCounts[r.target] % 2 === 0 ? 7 : 3;
          }
          break;
        default:
          pts = 0;
      }
      totalScore += pts;
      breakdown.push({ id: card.id, pts });
    }
  });

  return { total: totalScore, counts: myCounts, breakdown };
};
