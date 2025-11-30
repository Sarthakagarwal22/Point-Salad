import React from "react";
import type { CardType, VeggieType } from "../types/game";
import { ICONS } from "../constants/veggies";
import { Ban } from "lucide-react";

const RuleDisplay: React.FC<{ card: CardType; size: "md" | "lg" }> = ({
  card,
  size,
}) => {
  const r = card.rule;
  const textSizeLarge = size === "lg" ? "text-[1.75rem]" : "text-[1.25rem]";
  const textSizeMedium = size === "lg" ? "text-[1.25rem]" : "text-[1rem]";
  const textSizeSmall = "text-base";

  const renderStacked = (
    lines: { text: React.ReactNode; color?: string }[]
  ) => (
    <div
      className={`text-center font-bold ${textSizeLarge} flex flex-col ${
        size === "lg" ? "gap-4" : "gap-2"
      } leading-none`}
    >
      {lines.map((line, i) => (
        <div key={i} className={line.color || ""}>
          {line.text}
        </div>
      ))}
    </div>
  );
  const renderEquation = (items: VeggieType[], points: number) => (
    <div className={`text-center font-bold ${textSizeLarge} leading-tight`}>
      <div className="flex justify-center items-center gap-1">
        {items.map((item, i) => (
          <React.Fragment key={i}>
            <span>{ICONS[item]}</span>
            {i < items.length - 1 && (
              <span className="text-xl text-slate-400 font-light">+</span>
            )}
          </React.Fragment>
        ))}
      </div>
      <div className={`mt-2`}>= {points}</div>
    </div>
  );
  const renderPyramid = (
    top: VeggieType,
    bottom: [VeggieType, VeggieType],
    points: number,
    isPenalty = false,
    bottomPoints?: [number, number]
  ) => (
    <div className={`flex flex-col items-center justify-center font-bold`}>
      <div className={textSizeLarge}>{ICONS[top]}</div>
      <div className={`flex items-center gap-1 ${textSizeLarge} -mt-1`}>
        <span className="text-slate-400 font-light text-xl">+</span>
        <div className="flex flex-col items-center">
          <span>{ICONS[bottom[0]]}</span>
          {bottomPoints && (
            <span className={`text-lg font-bold text-red-500`}>
              {bottomPoints[0]}
            </span>
          )}
        </div>
        <span className="text-slate-400 font-light text-xl">+</span>
        <div className="flex flex-col items-center">
          <span>{ICONS[bottom[1]]}</span>
          {bottomPoints && (
            <span className={`text-lg font-bold text-red-500`}>
              {bottomPoints[1]}
            </span>
          )}
        </div>
      </div>
      <div className={`mt-1 ${textSizeLarge} leading-none`}>
        {isPenalty ? `${points}` : `= ${points}`}
      </div>
    </div>
  );

  switch (r.type) {
    case "simple":
      return (
        <div className={`text-center font-bold ${textSizeLarge}`}>
          {r.points} / {ICONS[r.target]}
        </div>
      );
    case "combo":
      return renderStacked([
        { text: `${r.points}/${ICONS[r.targets[0]]}` },
        { text: `${r.points}/${ICONS[r.targets[1]]}` },
      ]);
    case "weighted_combo":
      return renderStacked([
        { text: `${r.pointsA}/${ICONS[r.targets[0]]}` },
        { text: `${r.pointsB}/${ICONS[r.targets[1]]}` },
      ]);
    case "penalty":
      return renderStacked([
        { text: `${r.goodPts}/${ICONS[r.good]}` },
        {
          text: `${r.badPts}/${ICONS[r.bad]}`,
          color: "text-red-500 dark:text-red-400",
        },
      ]);
    case "penalty_complex":
      return renderStacked([
        { text: `${r.goodPts}/${ICONS[r.good]}` },
        { text: `-1/${ICONS[r.bad[0]]}`, color: "text-red-500" },
        { text: `-1/${ICONS[r.bad[1]]}`, color: "text-red-500" },
      ]);
    case "pair":
      return renderEquation([r.targets[0], r.targets[1]], r.points);
    case "triplet":
      return renderPyramid(
        r.targets[0],
        [r.targets[1], r.targets[2]],
        r.points
      );
    case "mixed_triplet":
      return renderPyramid(r.primary, [r.primary, r.secondary], r.points);
    case "threshold":
      if (r.count === 3) {
        return renderPyramid(r.target, [r.target, r.target], r.points);
      }
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          {r.points} Pts
          <br />
          <span
            className={`${textSizeSmall} font-normal text-slate-500 dark:text-slate-400`}
          >
            per {r.count}
          </span>{" "}
          <span className={textSizeLarge}>{ICONS[r.target]}</span>
        </div>
      );
    case "most":
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          {r.points} Most
          <br />
          <span className={textSizeLarge}>{ICONS[r.target]}</span>
        </div>
      );
    case "fewest":
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          {r.points} Fewest
          <br />
          <span className={textSizeLarge}>{ICONS[r.target]}</span>
        </div>
      );
    case "variety":
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          {r.points} / Type
        </div>
      );
    case "missing_type":
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          {r.points} / Missing
          <br />
          <Ban
            size={size === "lg" ? 24 : 20}
            className="inline text-red-400 mt-1"
          />
        </div>
      );
    case "complete_set":
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          {r.points} For All Types
        </div>
      );
    case "even_odd":
      return (
        <div className={`text-center font-bold ${textSizeMedium}`}>
          7 Even
          <br />3 Odd
          <br />
          <span className={textSizeLarge}>{ICONS[r.target]}</span>
        </div>
      );
    default:
      return <div>?</div>;
  }
};

export default RuleDisplay;
