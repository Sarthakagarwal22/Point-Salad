import type { CardType, Rule, VeggieType } from "../types/game";
import { VEGGIES } from "../constants/veggies";

export const generateDeck = (): CardType[] => {
  let rules: Rule[] = [];

  // 1. SIMPLE MULTIPLIERS 2x (6 cards)
  VEGGIES.forEach((v) => rules.push({ type: "simple", target: v, points: 2 }));

  // 2. COMBO 1/1 (15 cards - all unique pairs)
  for (let i = 0; i < VEGGIES.length; i++) {
    for (let j = i + 1; j < VEGGIES.length; j++) {
      rules.push({
        type: "combo",
        targets: [VEGGIES[i], VEGGIES[j]],
        points: 1,
      });
    }
  }

  // 3. THRESHOLD / SETS (6 cards)
  // 3 for 8pts
  VEGGIES.forEach((v) => {
    rules.push({ type: "threshold", target: v, count: 3, points: 8 });
  });

  // 4. PENALTY STANDARD (+4 / -2) (6 cards)
  VEGGIES.forEach((v, i) => {
    const bad = VEGGIES[(i + 3) % 6];
    rules.push({ type: "penalty", good: v, bad: bad, goodPts: 4, badPts: -2 });
  });

  // 5. PENALTY COMPLEX (+4 / -1 / -1) (6 cards)
  VEGGIES.forEach((v, i) => {
    const bad1 = VEGGIES[(i + 1) % 6];
    const bad2 = VEGGIES[(i + 5) % 6];
    rules.push({
      type: "penalty_complex",
      good: v,
      bad: [bad1, bad2],
      goodPts: 4,
      badPts: -1,
    });
  });

  // 6. PENALTY (+3 / -2) (6 cards)
  VEGGIES.forEach((v, i) => {
    const bad = VEGGIES[(i + 2) % 6];
    rules.push({ type: "penalty", good: v, bad: bad, goodPts: 3, badPts: -2 });
  });

  // 7. PAIRS 5pts (15 cards - all unique pairs)
  for (let i = 0; i < VEGGIES.length; i++) {
    for (let j = i + 1; j < VEGGIES.length; j++) {
      rules.push({
        type: "pair",
        targets: [VEGGIES[i], VEGGIES[j]],
        points: 5,
      });
    }
  }

  // 8. MOST (6 cards)
  VEGGIES.forEach((v) => rules.push({ type: "most", target: v, points: 10 }));

  // 9. FEWEST (6 cards)
  VEGGIES.forEach((v) => rules.push({ type: "fewest", target: v, points: 7 }));

  // 10. EVEN / ODD COMBINED (6 cards)
  VEGGIES.forEach((v) => {
    rules.push({ type: "even_odd", target: v });
  });

  // 11. TRIPLETS (Distinct A, B, C) (6 cards)
  VEGGIES.forEach((v, i) => {
    const t2 = VEGGIES[(i + 1) % 6];
    const t3 = VEGGIES[(i + 2) % 6];
    rules.push({ type: "triplet", targets: [v, t2, t3], points: 8 });
  });

  // 12. MIXED TRIPLETS (2 of A, 1 of B) (6 cards)
  VEGGIES.forEach((v, i) => {
    const t2 = VEGGIES[(i + 3) % 6];
    rules.push({ type: "mixed_triplet", primary: v, secondary: t2, points: 8 });
  });

  // 13. SPECIALS (6 cards)
  rules.push({ type: "variety", points: 3 });
  rules.push({ type: "variety", points: 3 });
  rules.push({ type: "missing_type", points: 3 });
  rules.push({ type: "missing_type", points: 3 });
  rules.push({ type: "complete_set", points: 12 });
  rules.push({ type: "complete_set", points: 12 });

  // 14. WEIGHTED COMBOS (12 cards)
  VEGGIES.forEach((v, i) => {
    const t2 = VEGGIES[(i + 1) % 6];
    rules.push({
      type: "weighted_combo",
      targets: [v, t2],
      pointsA: 2,
      pointsB: 1,
    });
  });
  VEGGIES.forEach((v, i) => {
    const t2 = VEGGIES[(i + 2) % 6];
    rules.push({
      type: "weighted_combo",
      targets: [v, t2],
      pointsA: 2,
      pointsB: 1,
    });
  });

  // Shuffle and Assign to Cards (18 per Veggie)
  rules = rules.sort(() => Math.random() - 0.5);

  const veggieGroups: Record<VeggieType, CardType[]> = {} as Record<
    VeggieType,
    CardType[]
  >;
  VEGGIES.forEach((v) => (veggieGroups[v] = []));

  let ruleIdx = 0;
  let idCounter = 1;

  VEGGIES.forEach((vegType) => {
    for (let i = 0; i < 18; i++) {
      const rule = rules[ruleIdx % rules.length];
      ruleIdx++;
      veggieGroups[vegType].push({
        id: idCounter++,
        veggie: vegType,
        rule: rule,
        isFlippedToVeggie: false,
      });
    }
  });

  const cardsPerVeggie = 18;
  let finalDeck: CardType[] = [];
  VEGGIES.forEach((veg) => {
    const shuffledGroup = veggieGroups[veg].sort(() => Math.random() - 0.5);
    finalDeck = [...finalDeck, ...shuffledGroup.slice(0, cardsPerVeggie)];
  });

  return finalDeck.sort(() => Math.random() - 0.5);
};

export const balancePiles = (currentPiles: CardType[][]): CardType[][] => {
  // Check if any specific pile is empty
  const hasEmptyPile = currentPiles.some((p) => p.length === 0);

  // If no piles are empty, no need to rebalance
  if (!hasEmptyPile) return currentPiles;

  // Separate preserved tops and the pool of cards to redistribute
  const tops: (CardType | null)[] = [null, null, null];
  const pool: CardType[] = [];

  currentPiles.forEach((pile, index) => {
    if (pile.length > 0) {
      // Preserve the top card (last in array) so it doesn't change for the user
      tops[index] = pile[pile.length - 1];
      // Add the rest (bottom cards) to the pool
      pool.push(...pile.slice(0, -1));
    }
  });

  // If pool is empty (decks only have 1 or 0 cards left), we can't rebalance
  // without moving a top card, so we just return the current state.
  if (pool.length === 0) return currentPiles;

  // Shuffle the pool to ensure randomness for the bottom cards
  pool.sort(() => Math.random() - 0.5);

  // Initialize new piles
  const newPiles: CardType[][] = [[], [], []];

  // Track projected size (including the reserved top) to ensure even distribution
  // If a pile has a top reserved, it starts with a virtual count of 1
  const sizes = tops.map((t) => (t ? 1 : 0));

  // Distribute pool cards to the smallest pile first to balance heights
  pool.forEach((card) => {
    let minIdx = 0;
    // Find the pile with the fewest total cards
    for (let i = 1; i < 3; i++) {
      if (sizes[i] < sizes[minIdx]) {
        minIdx = i;
      }
    }

    newPiles[minIdx].push(card);
    sizes[minIdx]++;
  });

  // Finally, add the preserved tops back to the top (end) of their original piles
  tops.forEach((topCard, index) => {
    if (topCard) {
      newPiles[index].push(topCard);
    }
  });

  return newPiles;
};
