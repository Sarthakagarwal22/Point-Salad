import React, { useState } from "react";
import type { CardType, ScoreData, VeggieType, Player } from "../types/game";
import { PLAYER_COLORS, ICONS } from "../constants/veggies";
import Card from "./Card";
import { Trophy, RefreshCw } from "lucide-react";

interface PlayerBoardProps {
  playerIndex: number;
  hand: CardType[];
  players?: Player[];
  playersScoreData?: ScoreData[];
  isCurrentTurn: boolean;
  onFlipCard: (id: number) => void;
  scoreData: ScoreData;
  hasFlipped: boolean;
  onShowInfo: (card: CardType) => void;
}

const PlayerBoard: React.FC<PlayerBoardProps> = ({
  playerIndex,
  hand,
  players,
  playersScoreData,
  isCurrentTurn,
  onFlipCard,
  scoreData,
  hasFlipped,
  onShowInfo,
}) => {
  const pointCards = hand.filter((c) => !c.isFlippedToVeggie);
  const pColor = PLAYER_COLORS[playerIndex % PLAYER_COLORS.length];

  const containerClasses = isCurrentTurn
    ? `bg-slate-800 border-2 ${pColor.border} shadow-lg ring-1 ${pColor.ring}`
    : "bg-slate-800 border border-slate-700";

  // If this is the second card (index === 1), render an accordion for other players
  const isAccordion = playerIndex === 1 && players && players.length > 1;
  const otherPlayerIndices: number[] = isAccordion
    ? players!.map((_, i: number) => i).filter((i: number) => i !== 0)
    : [];
  const [activeOther, setActiveOther] = useState<number>(
    otherPlayerIndices[0] ?? -1
  );

  return (
    <div
      className={`rounded-xl p-3 transition-colors duration-300 flex flex-col h-full max-h-[500px] ${containerClasses}`}
    >
      {/* Header */}
      <div
        className={`flex justify-between items-center mb-3 pb-2 border-b border-slate-700`}
      >
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${pColor.normal}`}
          >
            P{playerIndex + 1}
          </div>
          <span
            className={`font-bold text-sm ${
              isCurrentTurn ? "text-slate-100" : "text-slate-400"
            }`}
          >
            {isCurrentTurn ? "Current Turn" : `Player ${playerIndex + 1}`}
          </span>
        </div>
        <div
          className={`text-right flex items-center gap-2 px-3 py-1 rounded-full border ${"bg-slate-900 border-slate-700"}`}
        >
          <Trophy size={14} className="text-yellow-500" />
          <div className={`text-lg font-black ${"text-white"}`}>
            {scoreData.total}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto pr-1">
        {/* Section 1: Veggie Inventory */}
        <div
          className={`rounded-lg p-2 border bg-slate-900 border-slate-700 sticky top-0 z-30`}
        >
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Veggies
          </div>
          <div className="grid grid-cols-6 gap-2">
            {Object.keys(ICONS).map((key) => {
              const veg = key as VeggieType;
              const count = scoreData.counts[veg] || 0;
              return (
                <div
                  key={veg}
                  className={`flex flex-col items-center justify-center p-1.5 rounded ${
                    count > 0
                      ? "bg-slate-800 shadow-sm border border-slate-600 text-white"
                      : "opacity-30 grayscale"
                  }`}
                >
                  <span className="text-xl leading-none mb-1">
                    {ICONS[veg]}
                  </span>
                  <span className="font-bold text-sm leading-none">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Point Cards */}
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex justify-between items-center">
            <span>Score Cards ({pointCards.length})</span>
            <span className="text-[10px] font-normal normal-case italic">
              Scroll for more
            </span>
          </div>
          {isAccordion ? (
            <div className="rounded-lg border p-2 bg-slate-900/50 border-slate-700">
              <div className="flex gap-2 mb-3 overflow-x-auto">
                {otherPlayerIndices.map((idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveOther(idx)}
                    className={`px-3 py-1 rounded-md text-sm font-bold ${
                      activeOther === idx
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    Player {idx + 1}
                  </button>
                ))}
              </div>
              <div className="rounded-lg p-3 border min-h-[160px]">
                {activeOther === -1 ? (
                  <div className="w-full text-center text-xs text-slate-400 italic">
                    Select a player
                  </div>
                ) : (
                  (() => {
                    const other = players![activeOther];
                    const otherScore = playersScoreData
                      ? playersScoreData[activeOther]
                      : undefined;
                    const otherPointCards = other.hand.filter(
                      (c: CardType) => !c.isFlippedToVeggie
                    );
                    return (
                      <div className="flex flex-wrap gap-4 justify-center">
                        {otherPointCards.length === 0 && (
                          <div className="w-full text-center text-xs text-slate-400 italic self-center">
                            No point cards
                          </div>
                        )}
                        {otherPointCards.map((card: CardType) => (
                          <div
                            key={card.id}
                            className="relative group w-24 h-36"
                          >
                            <div className="w-full h-full transform hover:scale-105 transition-transform duration-200 origin-center">
                              <Card
                                card={card}
                                side="point"
                                disabled={true}
                                onInfo={onShowInfo}
                              />
                            </div>
                            <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full shadow-sm border border-yellow-500 z-10">
                              {otherScore
                                ? otherScore.breakdown.find(
                                    (b: { id: number; pts: number }) =>
                                      b.id === card.id
                                  )?.pts || 0
                                : 0}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
          ) : (
            <div
              className={`flex flex-wrap gap-4 justify-center rounded-lg p-3 border min-h-[160px] ${"bg-slate-900/50 border-slate-700"}`}
            >
              {pointCards.length === 0 && (
                <div className="w-full text-center text-xs text-slate-400 italic self-center">
                  No point cards yet
                </div>
              )}
              {pointCards.map((card) => (
                <div key={card.id} className="relative group w-24 h-36">
                  {/* Card Display */}
                  <div className="w-full h-full transform hover:scale-105 transition-transform duration-200 origin-center">
                    <Card
                      card={card}
                      side="point"
                      disabled={!isCurrentTurn}
                      onInfo={onShowInfo}
                    />
                  </div>

                  {/* Actions Overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full shadow-sm border border-yellow-500 z-10">
                      {scoreData.breakdown.find((b) => b.id === card.id)?.pts ||
                        0}
                    </div>

                    {isCurrentTurn && !hasFlipped && (
                      <button
                        onClick={() => onFlipCard(card.id)}
                        className="pointer-events-auto absolute -bottom-2 -right-2 bg-slate-800 text-white p-1.5 rounded-full shadow-lg hover:bg-black z-20 transition-transform hover:scale-110 border-2 border-white"
                        title="Flip to Veggie"
                      >
                        <RefreshCw size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayerBoard;
