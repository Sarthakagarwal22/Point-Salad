import type { CardType, Player } from "../types/game";

export interface GameSaveState {
  gameState: "setup" | "playing" | "end";
  numPlayers: number;
  drawPiles: CardType[][];
  market: (CardType | null)[];
  players: Player[];
  currentPlayerIdx: number;
  turnAction: {
    type: "veggies" | "point" | null;
    selectedIndices: number[];
  };
  hasFlippedThisTurn: boolean;
  timer: number;
}

const STORAGE_KEY = "point-salad-game-state";

export function saveGameState(state: GameSaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to save game state:", error);
  }
}

export function loadGameState(): GameSaveState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Failed to load game state:", error);
    return null;
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear game state:", error);
  }
}
