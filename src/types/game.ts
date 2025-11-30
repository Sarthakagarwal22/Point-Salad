export type VeggieType =
  | "chilli"
  | "lettuce"
  | "carrot"
  | "corn"
  | "onion"
  | "tomato";

export type Rule =
  | { type: "simple"; target: VeggieType; points: number }
  | { type: "combo"; targets: [VeggieType, VeggieType]; points: number }
  | {
      type: "weighted_combo";
      targets: [VeggieType, VeggieType];
      pointsA: number;
      pointsB: number;
    }
  | { type: "threshold"; target: VeggieType; count: number; points: number }
  | {
      type: "penalty";
      good: VeggieType;
      bad: VeggieType;
      goodPts: number;
      badPts: number;
    }
  | {
      type: "penalty_complex";
      good: VeggieType;
      bad: [VeggieType, VeggieType];
      goodPts: number;
      badPts: number;
    }
  | { type: "pair"; targets: [VeggieType, VeggieType]; points: number }
  | {
      type: "triplet";
      targets: [VeggieType, VeggieType, VeggieType];
      points: number;
    }
  | {
      type: "mixed_triplet";
      primary: VeggieType;
      secondary: VeggieType;
      points: number;
    }
  | { type: "most"; target: VeggieType; points: number }
  | { type: "fewest"; target: VeggieType; points: number }
  | { type: "variety"; points: number }
  | { type: "missing_type"; points: number }
  | { type: "complete_set"; points: number }
  | { type: "even_odd"; target: VeggieType };

export interface CardType {
  id: number;
  veggie: VeggieType;
  rule: Rule;
  isFlippedToVeggie: boolean;
}

export interface Player {
  id: number;
  hand: CardType[];
}

export interface ScoreData {
  total: number;
  counts: Record<VeggieType, number>;
  breakdown: { id: number; pts: number }[];
}

export interface TurnAction {
  type: "veggies" | "point" | null;
  selectedIndices: number[];
}
