import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Trophy, RefreshCw, Eye, Sparkles } from "lucide-react";
import { sounds } from "@/lib/sounds";

export interface GameResultInfo {
  winner: "w" | "b" | "draw" | null;
  reason: string;
  ratingDelta?: number;
  playerWon: boolean;
  gameId?: string;
}

interface GameOverModalProps {
  isOpen: boolean;
  result: GameResultInfo | null;
  onNewGame: () => void;
  onReviewBoard: () => void;
  onAnalyze?: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  result,
  onNewGame,
  onReviewBoard,
  onAnalyze,
}) => {
  useEffect(() => {
    if (isOpen && result?.playerWon) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.65 },
        colors: ["#B69A65", "#D8C18E", "#F0EDE5", "#22221F"],
        disableForReducedMotion: true,
      });
    }
  }, [isOpen, result]);

  if (!isOpen || !result) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#22221F]/30 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white border border-[#E9E6DE] rounded-3xl p-7 shadow-luxury-card text-center space-y-5">
        {/* Icon / Emblem */}
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F8F7F3] border border-[#E9E6DE] flex items-center justify-center text-[#B69A65]">
          <Trophy className="w-7 h-7" />
        </div>

        <div>
          <h2 className="font-serif text-2xl font-medium text-[#22221F]">
            {result.winner === "draw"
              ? "Peaceful Resolution"
              : result.playerWon
              ? "Brilliant Victory"
              : "Defeat with Dignity"}
          </h2>
          <p className="text-xs text-[#85837B] mt-1 font-sans">{result.reason}</p>
        </div>

        {/* Rating adjustment pill */}
        {result.ratingDelta !== undefined && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8F7F3] border border-[#E9E6DE] text-xs font-dmsans font-semibold text-[#22221F]">
            <span>Rating Adjustment:</span>
            <span
              className={
                result.ratingDelta >= 0 ? "text-[#6C9277]" : "text-[#9A3838]"
              }
            >
              {result.ratingDelta >= 0 ? `+${result.ratingDelta}` : result.ratingDelta} ELO
            </span>
          </div>
        )}

        {/* Buttons */}
        <div className="space-y-2 pt-2">
          {onAnalyze && (
            <button
              onClick={() => {
                sounds.playUiClick();
                onAnalyze();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs hover:shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#B69A65]" />
              <span>Full Stockfish Game Analysis</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                sounds.playUiClick();
                onReviewBoard();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-4 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#22221F] rounded-xl text-xs font-medium transition-all"
            >
              <Eye className="w-4 h-4 text-[#85837B]" />
              <span>Review Board</span>
            </button>

            <button
              onClick={() => {
                sounds.playUiClick();
                onNewGame();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-4 bg-[#F8F7F3] hover:bg-[#F0EDE5] border border-[#E9E6DE] text-[#22221F] rounded-xl text-xs font-medium transition-all"
            >
              <RefreshCw className="w-4 h-4 text-[#B69A65]" />
              <span>Rematch</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
