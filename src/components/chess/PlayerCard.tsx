import React from "react";
import { ChessPiece, PieceType } from "./ChessPiece";
import { Clock } from "lucide-react";

interface PlayerCardProps {
  name: string;
  title?: string;
  rating: number;
  avatarText: string;
  color: "w" | "b";
  timeRemainingSeconds: number;
  isActiveTurn: boolean;
  capturedPieces: string[]; // array of piece chars captured by this player
  materialDiff?: number; // points advantage
  isAi?: boolean;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({
  name,
  title,
  rating,
  avatarText,
  color,
  timeRemainingSeconds,
  isActiveTurn,
  capturedPieces,
  materialDiff,
  isAi,
}) => {
  // Format seconds to mm:ss
  const minutes = Math.floor(timeRemainingSeconds / 60);
  const seconds = timeRemainingSeconds % 60;
  const timeFormatted = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  // Piece ordering for captured display
  const piecePriority: Record<string, number> = { q: 5, r: 4, b: 3, n: 2, p: 1 };
  const sortedCaptured = [...capturedPieces].sort(
    (a, b) => (piecePriority[b] || 0) - (piecePriority[a] || 0)
  );

  // Group captured pieces for clean luxury counter display
  const capturedCounts: Record<string, number> = {};
  sortedCaptured.forEach((p) => {
    capturedCounts[p] = (capturedCounts[p] || 0) + 1;
  });

  return (
    <div
      className={`w-full flex items-center justify-between px-4 sm:px-6 py-3 rounded-2xl bg-white border transition-all duration-300 ${
        isActiveTurn
          ? "border-[#B69A65]/70 shadow-[0_4px_24px_-4px_rgba(182,154,101,0.15)] ring-1 ring-[#B69A65]/30"
          : "border-[#E9E6DE] shadow-[0_2px_12px_-2px_rgba(34,34,31,0.03)]"
      }`}
    >
      {/* Player Identity */}
      <div className="flex items-center gap-3">
        {/* Avatar Monogram */}
        <div
          className={`relative w-10 h-10 rounded-xl flex items-center justify-center font-sans text-xs font-semibold tracking-wider transition-transform ${
            color === "w"
              ? "bg-[#F8F7F3] text-[#22221F] border border-[#E9E6DE]"
              : "bg-[#22221F] text-white border border-[#3A3834]"
          }`}
        >
          {avatarText}
          {isActiveTurn && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#B69A65] ring-2 ring-white animate-pulse" />
          )}
        </div>

        {/* Name, Title & Rating */}
        <div>
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm sm:text-base font-medium text-[#22221F]">
              {name}
            </span>
            {title && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-sans font-semibold tracking-wider bg-[#F0EDE5] text-[#22221F] border border-[#E9E6DE]">
                {title}
              </span>
            )}
            {isAi && (
              <span className="text-[10px] text-[#85837B] font-sans tracking-wide">
                Engine
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs font-dmsans text-[#85837B] font-medium">
              {rating} ELO
            </span>

            {/* Captured Pieces Inline */}
            <div className="flex items-center gap-1">
              {Object.entries(capturedCounts).map(([pieceChar, count]) => (
                <div key={pieceChar} className="flex items-center">
                  <div className="w-4 h-4">
                    <ChessPiece
                      type={pieceChar as PieceType}
                      color={color === "w" ? "b" : "w"}
                      size={16}
                    />
                  </div>
                  {count > 1 && (
                    <span className="text-[10px] font-dmsans text-[#85837B] font-semibold -ml-0.5">
                      {count}
                    </span>
                  )}
                </div>
              ))}

              {materialDiff !== undefined && materialDiff > 0 && (
                <span className="text-[11px] font-dmsans font-semibold text-[#6C9277] ml-1 bg-[#6C9277]/10 px-1.5 py-0.2 rounded">
                  +{materialDiff}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Luxury Digital Timer */}
      <div
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border transition-all ${
          isActiveTurn
            ? "bg-[#22221F] text-white border-[#22221F] shadow-xs"
            : "bg-[#F8F7F3] text-[#22221F] border-[#E9E6DE]"
        }`}
      >
        <Clock
          className={`w-3.5 h-3.5 ${
            isActiveTurn ? "text-[#B69A65]" : "text-[#85837B]"
          }`}
        />
        <span
          className={`font-dmsans text-sm sm:text-base font-semibold tracking-wider tabular-nums ${
            timeRemainingSeconds < 30 ? "text-[#B69A65]" : ""
          }`}
        >
          {timeFormatted}
        </span>
      </div>
    </div>
  );
};
