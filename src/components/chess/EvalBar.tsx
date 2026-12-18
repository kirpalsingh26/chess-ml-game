import React from "react";

interface EvalBarProps {
  score: number; // centipawns: positive = White advantage, negative = Black advantage
  isFlipped?: boolean;
}

export const EvalBar: React.FC<EvalBarProps> = ({ score, isFlipped = false }) => {
  // Clamp score between -1000 and 1000 centipawns for bar percentage (10 pawns max)
  const clampedScore = Math.max(-1000, Math.min(1000, score));
  
  // Convert to percentage (50% is equal)
  // score = 0 -> 50%
  // score = +500 -> ~75%
  // Sigmoid-like or linear mapping
  const pawnAdvantage = clampedScore / 100;
  const whitePercent = 50 + (pawnAdvantage / 10) * 45; // ranges 5% to 95%
  const clampedWhitePercent = Math.max(5, Math.min(95, whitePercent));

  const displayAdvantage = Math.abs(score / 100).toFixed(1);
  const isWhiteAdvantage = score >= 0;

  return (
    <div className="flex flex-col items-center gap-1.5 h-full py-1">
      <div className="relative w-2.5 sm:w-3 h-full min-h-[320px] rounded-full overflow-hidden bg-[#22221F] border border-[#E9E6DE] shadow-xs flex flex-col justify-end">
        {/* White portion of the bar */}
        <div
          className="w-full bg-[#FFFFFF] transition-all duration-500 ease-out"
          style={{ height: `${isFlipped ? 100 - clampedWhitePercent : clampedWhitePercent}%` }}
        />
        {/* Center balance mark */}
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[1px] bg-[#B69A65]/70" />
      </div>

      <span className="font-dmsans text-[10px] font-semibold text-[#85837B] tabular-nums">
        {score === 0 ? "0.0" : isWhiteAdvantage ? `+${displayAdvantage}` : `-${displayAdvantage}`}
      </span>
    </div>
  );
};
