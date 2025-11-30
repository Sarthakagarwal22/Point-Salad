import React from "react";
import type { CardType } from "../types/game";
import { COLORS, ICONS } from "../constants/veggies";
import { Check } from "lucide-react";

const VeggieCard: React.FC<{
  card: CardType;
  size: "md" | "lg";
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}> = ({ card, size, selected, disabled, onClick }) => {
  const sizeClasses = size === "lg" ? "w-32 h-48" : "w-24 h-36";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative ${sizeClasses} rounded-lg shadow-md flex flex-col items-center justify-center transition-all duration-200
        ${COLORS[card.veggie]} 
        ${selected ? "ring-4 ring-blue-500 scale-105 z-10" : "hover:scale-105"}
        ${
          disabled
            ? "opacity-50 cursor-not-allowed grayscale"
            : "cursor-pointer"
        }
      `}
    >
      <span className={size === "lg" ? "text-6xl" : "text-4xl"}>
        {ICONS[card.veggie]}
      </span>
      <span
        className={`font-bold uppercase mt-2 ${
          size === "lg" ? "text-lg" : "text-sm"
        }`}
      >
        {card.veggie}
      </span>
      {selected && (
        <div className="absolute -top-2 -right-2 bg-blue-500 text-white rounded-full p-1 shadow">
          <Check size={size === "lg" ? 20 : 16} />
        </div>
      )}
    </button>
  );
};

export default VeggieCard;
