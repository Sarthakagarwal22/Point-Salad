import React, { useState } from "react";
import type { Player, ScoreData, CardType } from "../types/game";
import Card from "./Card";

interface PlayersAccordionProps {
  players: Player[];
  playersScoreData?: ScoreData[];
  onShowInfo: (card: CardType) => void;
}

const PlayersAccordion: React.FC<PlayersAccordionProps> = ({
  players,
  playersScoreData,
  onShowInfo,
}) => {
  // tabs exclude player 1 (index 0)
  const otherIndices = players.map((_, i) => i).filter((i) => i !== 0);
  const [active, setActive] = useState<number>(otherIndices[0] ?? -1);

  return (
    <div className="rounded-xl p-3 transition-colors duration-300 flex flex-col h-full max-h-[500px] bg-slate-800 border border-slate-700">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-700">
        <div className="font-bold text-sm">Players</div>
        <div className="ml-auto text-xs text-slate-400">View others</div>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto pr-1">
        <div className="flex gap-2 mb-3 overflow-x-auto">
          {otherIndices.map((idx) => (
            <button
              key={idx}
              onClick={() => setActive(idx)}
              className={`px-3 py-1 rounded-md text-sm font-bold ${
                active === idx
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              Player {idx + 1}
            </button>
          ))}
        </div>

        <div className="rounded-lg p-3 border min-h-[160px] bg-slate-900/50 border-slate-700">
          {active === -1 ? (
            <div className="w-full text-center text-xs text-slate-400 italic">
              Select a player
            </div>
          ) : (
            (() => {
              const other = players[active];
              const otherScore = playersScoreData
                ? playersScoreData[active]
                : undefined;
              const otherPointCards = other.hand.filter(
                (c) => !c.isFlippedToVeggie
              );
              return (
                <div className="flex flex-wrap gap-4 justify-center">
                  {otherPointCards.length === 0 && (
                    <div className="w-full text-center text-xs text-slate-400 italic self-center">
                      No point cards
                    </div>
                  )}
                  {otherPointCards.map((card) => (
                    <div key={card.id} className="relative group w-24 h-36">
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
                          ? otherScore.breakdown.find((b) => b.id === card.id)
                              ?.pts || 0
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
    </div>
  );
};

export default PlayersAccordion;
