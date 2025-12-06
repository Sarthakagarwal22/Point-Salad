import { useState, useMemo, useEffect, useRef } from "react";
import "./App.css";
import { TURN_DURATION, PLAYER_COLORS, VEGGIES } from "./constants/veggies";
import type { CardType, Player, VeggieType } from "./types/game";
import { getRuleDescription } from "./utils/rules";
import { generateDeck, balancePiles } from "./utils/deck";
import { calculateSinglePlayerScore } from "./utils/score";
import {
  saveGameState,
  loadGameState,
  clearGameState,
} from "./utils/localStorage";
import Card from "./components/Card";
import PlayerBoard from "./components/PlayerBoard";
import TutorialModal from "./components/TutorialModal";
import {
  Trophy,
  RotateCcw,
  Check,
  Clock,
  Users,
  ChefHat,
  Info,
  BookOpen,
  X,
} from "lucide-react";

export default function PointSaladGame() {
  const [gameState, setGameState] = useState<"setup" | "playing" | "end">(
    "setup"
  );
  const [numPlayers, setNumPlayers] = useState<number>(2);
  // deck is managed in piles/market now
  const [drawPiles, setDrawPiles] = useState<CardType[][]>([[], [], []]);
  const [market, setMarket] = useState<(CardType | null)[]>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState<number>(0);
  const [turnAction, setTurnAction] = useState<{
    type: "veggies" | "point" | null;
    selectedIndices: number[];
  }>({ type: null, selectedIndices: [] });
  const [hasFlippedThisTurn, setHasFlippedThisTurn] = useState<boolean>(false);
  const [timer, setTimer] = useState<number>(TURN_DURATION);
  const [explainedCard, setExplainedCard] = useState<CardType | null>(null);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const isInitialMount = useRef(true);

  // Restore game state on mount
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const saved = loadGameState();
      if (saved) {
        Promise.resolve().then(() => {
          setGameState(saved.gameState);
          setNumPlayers(saved.numPlayers);
          setDrawPiles(saved.drawPiles);
          setMarket(saved.market);
          setPlayers(saved.players);
          setCurrentPlayerIdx(saved.currentPlayerIdx);
          setTurnAction(saved.turnAction);
          setHasFlippedThisTurn(saved.hasFlippedThisTurn);
          setTimer(saved.timer);
        });
      }
    }
  }, []);

  // Save game state after every move
  useEffect(() => {
    if (!isInitialMount.current && gameState === "playing") {
      saveGameState({
        gameState,
        numPlayers,
        drawPiles,
        market,
        players,
        currentPlayerIdx,
        turnAction,
        hasFlippedThisTurn,
        timer,
      });
    }
  }, [
    gameState,
    numPlayers,
    drawPiles,
    market,
    players,
    currentPlayerIdx,
    turnAction,
    hasFlippedThisTurn,
    timer,
  ]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (gameState === "playing" && !explainedCard && !showTutorial) {
      interval = setInterval(() => {
        setTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, explainedCard, showTutorial]);

  useEffect(() => {
    if (timer === 0 && gameState === "playing") {
      Promise.resolve().then(() => {
        setTurnAction({ type: null, selectedIndices: [] });
        setHasFlippedThisTurn(false);
        setCurrentPlayerIdx((prev) => (prev + 1) % players.length);
        setTimer(TURN_DURATION);
      });
    }
  }, [timer, gameState, players.length]);

  const startGame = (selectedPlayerCount: number) => {
    const newDeck = generateDeck();
    const initialPlayers: Player[] = Array(selectedPlayerCount)
      .fill(null)
      .map((_, i) => ({ id: i, hand: [] }));
    const third = Math.ceil(newDeck.length / 3);
    const pile1 = newDeck.slice(0, third);
    const pile2 = newDeck.slice(third, third * 2);
    const pile3 = newDeck.slice(third * 2);
    const initialMarket = [
      pile1.pop() || null,
      pile2.pop() || null,
      pile3.pop() || null,
      pile1.pop() || null,
      pile2.pop() || null,
      pile3.pop() || null,
    ];
    // setDeck(newDeck); // deck is managed in piles/market now
    setDrawPiles([pile1, pile2, pile3]);
    setMarket(initialMarket);
    setPlayers(initialPlayers);
    setNumPlayers(selectedPlayerCount);
    setCurrentPlayerIdx(0);
    setTurnAction({ type: null, selectedIndices: [] });
    setHasFlippedThisTurn(false);
    setTimer(TURN_DURATION);
    setGameState("playing");
  };

  const resetGame = () => {
    clearGameState();
    setGameState("setup");
    setNumPlayers(2);
    setDrawPiles([[], [], []]);
    setMarket([null, null, null, null, null, null]);
    setPlayers([]);
    setCurrentPlayerIdx(0);
    setTurnAction({ type: null, selectedIndices: [] });
    setHasFlippedThisTurn(false);
    setTimer(TURN_DURATION);
  };

  const handleDrawPointCard = (pileIndex: number) => {
    if (turnAction.type === "veggies") return;
    const pile = drawPiles[pileIndex];
    if (pile.length === 0) return;
    const card = pile[pile.length - 1];
    let newPiles = drawPiles.map((p) => [...p]);
    newPiles[pileIndex] = pile.slice(0, -1);
    const newPlayers = [...players];
    newPlayers[currentPlayerIdx].hand.push({
      ...card,
      isFlippedToVeggie: false,
    });
    newPiles = balancePiles(newPiles);
    setDrawPiles(newPiles);
    setPlayers(newPlayers);
    endTurn(newPiles, market);
  };

  const handleSelectVeggie = (marketIndex: number) => {
    if (!market[marketIndex]) return;
    if (turnAction.type === "point") return;
    if (
      turnAction.type === "veggies" &&
      turnAction.selectedIndices.includes(marketIndex)
    ) {
      setTurnAction({
        type: turnAction.selectedIndices.length === 1 ? null : "veggies",
        selectedIndices: turnAction.selectedIndices.filter(
          (i) => i !== marketIndex
        ),
      });
      return;
    }
    const pilesEmpty = drawPiles.every((p) => p.length === 0);
    const validCardsInMarket = market.filter((c) => c !== null).length;
    const maxSelectable = pilesEmpty && validCardsInMarket === 1 ? 1 : 2;
    if (
      turnAction.type === "veggies" &&
      turnAction.selectedIndices.length >= maxSelectable
    )
      return;
    const newIndices = [...turnAction.selectedIndices, marketIndex];
    setTurnAction({ type: "veggies", selectedIndices: newIndices });
  };

  const confirmVeggieDraft = () => {
    if (turnAction.type !== "veggies") return;
    const pilesEmpty = drawPiles.every((p) => p.length === 0);
    const validCardsInMarket = market.filter((c) => c !== null).length;
    const required = pilesEmpty && validCardsInMarket === 1 ? 1 : 2;
    if (turnAction.selectedIndices.length !== required) return;
    const newPlayers = [...players];
    const newMarket = [...market];
    const indices = turnAction.selectedIndices.sort((a, b) => b - a);
    indices.forEach((idx) => {
      const card = newMarket[idx];
      if (card) {
        newPlayers[currentPlayerIdx].hand.push({
          ...card,
          isFlippedToVeggie: true,
        });
        newMarket[idx] = null;
      }
    });
    setPlayers(newPlayers);
    let newPiles = drawPiles.map((p) => [...p]);
    indices.forEach((idx) => {
      let pileIdxToDrawFrom = idx % 3;
      if (newPiles[pileIdxToDrawFrom].length === 0) {
        let largestIdx = -1;
        let maxSize = -1;
        newPiles.forEach((p, i) => {
          if (p.length > maxSize) {
            maxSize = p.length;
            largestIdx = i;
          }
        });
        pileIdxToDrawFrom = largestIdx;
      }
      if (pileIdxToDrawFrom !== -1 && newPiles[pileIdxToDrawFrom].length > 0) {
        const card = newPiles[pileIdxToDrawFrom].pop();
        if (card) newMarket[idx] = card;
      }
    });
    newPiles = balancePiles(newPiles);
    setDrawPiles(newPiles);
    setMarket(newMarket);
    endTurn(newPiles, newMarket);
  };

  const endTurn = (
    currentDrawPiles: CardType[][] = drawPiles,
    currentMarket: (CardType | null)[] = market
  ) => {
    setTurnAction({ type: null, selectedIndices: [] });
    setHasFlippedThisTurn(false);
    setTimer(TURN_DURATION);
    const marketEmpty = currentMarket.every((c) => c === null);
    const pilesEmpty = currentDrawPiles.every((p) => p.length === 0);
    if (marketEmpty && pilesEmpty) {
      setGameState("end");
    } else {
      setCurrentPlayerIdx((prev) => (prev + 1) % players.length);
    }
  };

  const handleFlipCardInHand = (cardId: number) => {
    if (hasFlippedThisTurn) return;
    const newPlayers = [...players];
    const player = newPlayers[currentPlayerIdx];
    const card = player.hand.find((c) => c.id === cardId);
    if (card && !card.isFlippedToVeggie) {
      card.isFlippedToVeggie = true;
      setPlayers(newPlayers);
      setHasFlippedThisTurn(true);
    }
  };

  // Always call endScores useMemo at the top level

  const canConfirm = (() => {
    if (turnAction.type !== "veggies") return false;
    const pilesEmpty = drawPiles.every((p) => p.length === 0);
    const validCardsInMarket = market.filter((c) => c !== null).length;
    const required = pilesEmpty && validCardsInMarket === 1 ? 1 : 2;
    return turnAction.selectedIndices.length === required;
  })();

  const requiredCount = (() => {
    const pilesEmpty = drawPiles.every((p) => p.length === 0);
    const validCardsInMarket = market.filter((c) => c !== null).length;
    return pilesEmpty && validCardsInMarket === 1 ? 1 : 2;
  })();

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Calculate scores for end screen (must be outside conditional to avoid hook order issues)
  const endScores = useMemo(() => {
    const allCounts = players.map((pl) => {
      const counts = {} as Record<VeggieType, number>;
      VEGGIES.forEach((v) => (counts[v] = 0));
      pl.hand.forEach((card) => {
        if (card.isFlippedToVeggie)
          counts[card.veggie] = (counts[card.veggie] || 0) + 1;
      });
      return counts;
    });
    return players.map((p, idx) =>
      calculateSinglePlayerScore(p.hand, allCounts, idx)
    );
  }, [players]);

  if (gameState === "setup") {
    return (
      <div
        className={`min-h-screen flex items-center justify-center font-sans p-4 transition-colors duration-300 ${"bg-slate-900 text-slate-100 dark"}`}
      >
        <div
          className={`p-8 rounded-2xl shadow-xl max-w-lg w-full text-center transition-colors duration-300 ${"bg-slate-800"}`}
        >
          <div className="flex justify-center mb-6 text-6xl animate-bounce">
            🥗
          </div>
          <h1 className={`text-4xl font-black mb-2 ${"text-emerald-400"}`}>
            Point Salad
          </h1>
          <p className={`mb-8 "text-slate-500"`}>
            Card Drafting • Set Collection • 2-6 Players
          </p>
          <div
            className={`p-6 rounded-xl border mb-8 ${"bg-slate-900 border-slate-700"}`}
          >
            <h3
              className={`font-bold mb-4 flex items-center justify-center gap-2 ${"text-slate-200"}`}
            >
              <Users size={20} /> Select Player Count
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {[2, 3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  onClick={() => startGame(num)}
                  className={`aspect-square flex items-center justify-center border-2 text-xl font-bold rounded-lg transition-all shadow-sm hover:shadow-md hover:-translate-y-1 ${"bg-slate-800 border-slate-600 text-slate-200 hover:border-emerald-500 hover:bg-slate-700"}`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
          {loadGameState() && (
            <div className="mb-8">
              <button
                onClick={() => {
                  const saved = loadGameState();
                  if (saved) {
                    setGameState(saved.gameState);
                    setNumPlayers(saved.numPlayers);
                    setDrawPiles(saved.drawPiles);
                    setMarket(saved.market);
                    setPlayers(saved.players);
                    setCurrentPlayerIdx(saved.currentPlayerIdx);
                    setTurnAction(saved.turnAction);
                    setHasFlippedThisTurn(saved.hasFlippedThisTurn);
                    setTimer(saved.timer);
                  }
                }}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} /> Resume Game
              </button>
            </div>
          )}
          <div className="flex justify-center mb-4">
            <button
              onClick={() => setShowTutorial(true)}
              className="flex items-center gap-2 text-sm font-bold text-blue-500 hover:underline"
            >
              <Info size={16} /> How to Play
            </button>
          </div>
          <div className={`text-left text-xs "text-slate-500"`}>
            <Info size={12} className="inline mr-1" /> Deck is 108 cards total
            (18 per veggie)
          </div>
        </div>
        {showTutorial && (
          <TutorialModal onClose={() => setShowTutorial(false)} />
        )}
      </div>
    );
  }

  if (gameState === "end") {
    const rankedPlayers = endScores
      .map((s, idx) => ({ ...s, playerId: idx }))
      .sort((a, b) => b.total - a.total);
    const winnerId = rankedPlayers[0].playerId;
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-4 bg-slate-800`}
      >
        <div
          className={`max-w-4xl w-full rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] bg-white`}
        >
          <div className="bg-slate-900 p-6 text-center flex-shrink-0">
            <h2 className="text-3xl font-bold text-white mb-2">Game Over!</h2>
            <div className="text-emerald-400 font-medium">
              Winner: Player {winnerId + 1}
            </div>
          </div>
          <div className="p-8 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {rankedPlayers.map((score, rank) => (
                <div
                  key={score.playerId}
                  className={`relative p-4 rounded-xl border-2 ${
                    rank === 0
                      ? "border-yellow-400 bg-yellow-50"
                      : "border-slate-100 bg-white"
                  }`}
                >
                  {rank === 0 && (
                    <Trophy className="absolute -top-3 -right-3 w-8 h-8 text-yellow-500 bg-white rounded-full p-1 border-2 border-yellow-400 shadow-sm" />
                  )}
                  <div
                    className={`font-bold uppercase tracking-wider text-xs mb-2 text-slate-500`}
                  >
                    Rank {rank + 1}
                  </div>
                  <div className={`font-black text-lg mb-2 text-slate-800`}>
                    Player {score.playerId + 1}
                  </div>
                  <div className="text-4xl font-black text-emerald-600 mb-4">
                    {score.total}{" "}
                    <span className={`text-sm font-normal text-slate-400`}>
                      pts
                    </span>
                  </div>
                  <div
                    className={`text-left text-xs space-y-1 p-2 rounded border bg-slate-50 border-slate-100 text-slate-500`}
                  >
                    <div className="flex justify-between">
                      <span>Veggies:</span>{" "}
                      <span>
                        {score.counts
                          ? Object.values(score.counts).reduce(
                              (a, b) => a + b,
                              0
                            )
                          : 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Point Cards:</span>{" "}
                      <span>{score.breakdown.length}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div
            className={`p-6 flex justify-center flex-shrink-0 border-t bg-slate-50 border-slate-100`}
          >
            <button
              onClick={resetGame}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-lg font-bold transition-colors"
            >
              <RotateCcw size={18} /> Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main game rendering (playing state)
  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${"bg-slate-900 text-slate-100 dark"}`}
    >
      <header
        className={`shadow-sm p-4 sticky top-0 z-30 ${"bg-slate-800 border-b border-slate-700"}`}
      >
        <div className="max-w-6xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-2 font-black text-xl text-emerald-600">
            <span>🥗</span>{" "}
            <span className="hidden sm:inline">Point Salad</span>
          </div>
          <div className="flex items-center gap-4">
            <>
              <div
                className={`px-4 py-1.5 rounded-full font-bold text-sm flex items-center gap-2 shadow-sm transition-colors duration-300 ${
                  PLAYER_COLORS[currentPlayerIdx % PLAYER_COLORS.length].dark
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
                Current Turn: Player {currentPlayerIdx + 1}
              </div>
              <div
                className={`flex items-center gap-2 font-mono font-bold text-lg px-3 py-1 rounded border ${
                  timer < 30
                    ? "bg-red-500/20 text-red-500 border-red-500/50 animate-pulse"
                    : "bg-slate-700 border-slate-600 text-slate-300"
                }`}
              >
                <Clock size={16} />
                {formatTime(timer)}
              </div>
            </>
            <div className="flex gap-2">
              <button
                onClick={() => setShowTutorial(true)}
                className="p-2 rounded-full hover:bg-slate-700 text-slate-400"
              >
                <BookOpen size={20} />
              </button>
              <button
                onClick={resetGame}
                className="p-2 rounded-full hover:bg-slate-700 text-slate-400"
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 flex flex-col gap-6 pb-20">
        {/* Market Section */}
        <section
          className={`rounded-xl p-6 shadow-sm border ${"bg-slate-800 border-slate-700"}`}
        >
          <h2
            className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${"text-slate-400"}`}
          >
            <ChefHat size={16} /> Market
            <span
              className={`text-xs font-normal normal-case ml-auto px-2 py-1 rounded ${"bg-slate-700 text-slate-300"}`}
            >
              {turnAction.type === "veggies"
                ? `Select ${requiredCount} Vegetables (${turnAction.selectedIndices.length}/${requiredCount})`
                : `Choose ${requiredCount} Veggies OR 1 Point Card`}
            </span>
          </h2>
          <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
            {/* Draw Piles */}
            <div className="flex gap-4">
              {drawPiles.map((pile, idx) => (
                <div key={`pile-${idx}`} className="relative group">
                  {pile.length > 0 ? (
                    <>
                      <div
                        className={`absolute top-0.5 left-0.5 w-32 h-48 rounded-lg border-2 bg-slate-700 border-slate-600`}
                      ></div>
                      <Card
                        card={pile[pile.length - 1]}
                        side="point"
                        onClick={() => handleDrawPointCard(idx)}
                        disabled={turnAction.type === "veggies"}
                        onInfo={setExplainedCard}
                        size="lg"
                      />
                      <div
                        className={`absolute -bottom-6 w-full text-center text-xs font-bold text-slate-500`}
                      >
                        Pile {idx + 1} ({pile.length})
                      </div>
                    </>
                  ) : (
                    <div
                      className={`w-32 h-48 border-2 border-dashed rounded-lg flex items-center justify-center text-xs border-slate-700 text-slate-600`}
                    >
                      Empty
                    </div>
                  )}
                </div>
              ))}
            </div>
            {/* Arrow Divider for Desktop */}
            <div className={`hidden md:block text-2xl text-slate-600`}>➔</div>
            {/* Veggie Market Grid */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 relative">
              {market.map((card, idx) => (
                <div key={`mkt-${idx}`} className="relative">
                  <Card
                    card={card}
                    side="veggie"
                    onClick={() => handleSelectVeggie(idx)}
                    selected={turnAction.selectedIndices.includes(idx)}
                    disabled={turnAction.type === "point" || !card}
                    onInfo={setExplainedCard}
                    size="lg"
                  />
                </div>
              ))}
            </div>
          </div>
          {/* Confirm Draft Button */}
          {canConfirm && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={confirmVeggieDraft}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-10 rounded-full shadow-lg animate-bounce flex items-center gap-2 transform transition-transform hover:scale-105"
              >
                Confirm Selection <Check size={18} />
              </button>
            </div>
          )}
        </section>
        {/* Player Hands Grid - Responsive */}
        <div
          className={`grid gap-4 ${
            numPlayers > 2
              ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "grid-cols-1 md:grid-cols-2"
          }`}
        >
          {players.map((p, idx) => (
            <PlayerBoard
              key={p.id}
              playerIndex={idx}
              hand={p.hand}
              isCurrentTurn={currentPlayerIdx === idx}
              onFlipCard={handleFlipCardInHand}
              scoreData={calculateSinglePlayerScore(
                p.hand,
                players.map((pl) => {
                  const counts = {} as Record<VeggieType, number>;
                  VEGGIES.forEach((v) => (counts[v] = 0));
                  pl.hand.forEach((card) => {
                    if (card.isFlippedToVeggie)
                      counts[card.veggie] = (counts[card.veggie] || 0) + 1;
                  });
                  return counts;
                }),
                idx
              )}
              hasFlipped={currentPlayerIdx === idx && hasFlippedThisTurn}
              onShowInfo={setExplainedCard}
            />
          ))}
        </div>
      </main>
      {/* Explanation Modal */}
      {explainedCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setExplainedCard(null)}
        >
          <div
            className={`rounded-xl shadow-2xl max-w-sm w-full p-6 relative animate-in fade-in zoom-in duration-200 bg-slate-800`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setExplainedCard(null)}
              className={`absolute top-4 right-4 text-slate-400 hover:text-white`}
            >
              <X size={20} />
            </button>
            <h3
              className={`text-xl font-bold mb-4 flex items-center gap-2 text-slate-100`}
            >
              <Info className="text-blue-500" /> Scoring Rule
            </h3>
            <div className="flex justify-center mb-6">
              <div className="scale-75 origin-center">
                <Card card={explainedCard} side="point" disabled={true} />
              </div>
            </div>
            <div
              className={`p-4 rounded-lg font-medium text-center bg-slate-700 text-blue-300`}
            >
              {getRuleDescription(explainedCard.rule)}
            </div>
            <p className="text-center text-xs mt-4 text-slate-500">
              Tap outside to close
            </p>
          </div>
        </div>
      )}
      {showTutorial && <TutorialModal onClose={() => setShowTutorial(false)} />}
    </div>
  );
}
