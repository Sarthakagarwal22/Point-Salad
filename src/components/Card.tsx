import VeggieCard from "./VeggieCard";
import PointCard from "./PointCard";
import type { CardType } from "../types/game";

interface CardProps {
  card: CardType | null;
  side: "veggie" | "point";
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  onInfo?: (card: CardType) => void;
  size?: "md" | "lg";
}

const Card: React.FC<CardProps> = ({
  card,
  side,
  onClick,
  disabled,
  selected,
  onInfo,
  size = "md",
}) => {
  const sizeClasses = size === "lg" ? "w-32 h-48" : "w-24 h-36";
  if (!card)
    return (
      <div
        className={`${sizeClasses} border-2 border-dashed border-gray-300 rounded-lg bg-gray-50/50 dark:bg-gray-800/30 dark:border-gray-700`}
      ></div>
    );
  const isVeggie = side === "veggie";
  if (isVeggie) {
    return (
      <VeggieCard
        card={card}
        size={size}
        selected={selected}
        disabled={disabled}
        onClick={onClick}
      />
    );
  }
  return (
    <PointCard
      card={card}
      size={size}
      selected={selected}
      disabled={disabled}
      onClick={onClick}
      onInfo={onInfo}
    />
  );
};

export default Card;
