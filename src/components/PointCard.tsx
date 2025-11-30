import React from "react";
import type { CardType } from "../types/game";
import { COLORS, ICONS } from "../constants/veggies";
import RuleDisplay from "./RuleDisplay";
import { HelpCircle } from "lucide-react";

const PointCard: React.FC<{
  card: CardType;
  size: "md" | "lg";
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onInfo?: (card: CardType) => void;
}> = ({ card, size, selected, disabled, onClick, onInfo }) => {
  const sizeClasses = size === "lg" ? "w-32 h-48" : "w-24 h-36";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative ${sizeClasses} rounded-lg shadow-md border-2 bg-white flex flex-col items-center justify-between p-2 transition-all duration-200 group/card
        ${selected ? "ring-4 ring-blue-500 scale-105" : "hover:scale-105"}
        ${
          disabled
            ? "opacity-50 cursor-not-allowed grayscale"
            : "cursor-pointer"
        }
        dark:bg-slate-800 dark:border-slate-600
        border-slate-300
      `}
    >
      <div className="w-full flex justify-center">
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
            COLORS[card.veggie].split(" ")[0]
          }`}
        >
          {ICONS[card.veggie]}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center text-slate-800 dark:text-slate-200 w-full">
        <RuleDisplay card={card} size={size} />
      </div>
      <div className="h-2"></div>
      {onInfo && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onInfo(card);
          }}
          className="absolute top-1 left-1 text-slate-300 hover:text-blue-500 transition-colors z-20 dark:text-slate-500 dark:hover:text-blue-400"
          title="What does this card do?"
        >
          <HelpCircle size={14} />
        </div>
      )}
    </button>
  );
};

export default PointCard;
