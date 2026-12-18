"use client";

import React, { useState, useRef } from "react";
import { ChessPiece, PieceType, PieceColor } from "./ChessPiece";
import { sounds } from "@/lib/sounds";

export interface SquareInfo {
  square: string; // e.g. "e4"
  piece: { type: PieceType; color: PieceColor } | null;
}

interface ChessBoardProps {
  fen: string;
  turn: "w" | "b";
  isFlipped?: boolean;
  selectedSquare: string | null;
  legalMoves: string[]; // target squares e.g. ["e5", "e6"]
  lastMove: { from: string; to: string } | null;
  inCheckSquare: string | null;
  onSquareClick: (square: string) => void;
  onPieceDrop: (from: string, to: string) => void;
  interactive?: boolean;
}

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"];

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  turn,
  isFlipped = false,
  selectedSquare,
  legalMoves,
  lastMove,
  inCheckSquare,
  onSquareClick,
  onPieceDrop,
  interactive = true,
}) => {
  const [draggedSquare, setDraggedSquare] = useState<string | null>(null);
  const [hoveredSquare, setHoveredSquare] = useState<string | null>(null);

  // Parse FEN to 8x8 grid
  const boardFen = fen.split(" ")[0];
  const rows = boardFen.split("/");
  const boardMatrix: (SquareInfo | null)[][] = [];

  for (let r = 0; r < 8; r++) {
    const rowStr = rows[r] || "";
    const rowCols: (SquareInfo | null)[] = [];
    let fileIdx = 0;

    for (let c = 0; c < rowStr.length; c++) {
      const char = rowStr[c];
      const emptyCount = parseInt(char, 10);

      if (!isNaN(emptyCount)) {
        for (let k = 0; k < emptyCount; k++) {
          const sq = `${FILES[fileIdx]}${8 - r}`;
          rowCols.push({ square: sq, piece: null });
          fileIdx++;
        }
      } else {
        const sq = `${FILES[fileIdx]}${8 - r}`;
        const isWhite = char === char.toUpperCase();
        rowCols.push({
          square: sq,
          piece: {
            type: char.toLowerCase() as PieceType,
            color: isWhite ? "w" : "b",
          },
        });
        fileIdx++;
      }
    }
    boardMatrix.push(rowCols);
  }

  // Adjust display order based on orientation
  const displayedRanks = isFlipped ? [...RANKS].reverse() : RANKS;
  const displayedFiles = isFlipped ? [...FILES].reverse() : FILES;

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, square: string, piece: SquareInfo["piece"]) => {
    if (!interactive || !piece) {
      e.preventDefault();
      return;
    }
    setDraggedSquare(square);
    e.dataTransfer.setData("text/plain", square);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetSquare: string) => {
    e.preventDefault();
    const sourceSquare = e.dataTransfer.getData("text/plain") || draggedSquare;
    setDraggedSquare(null);
    if (sourceSquare && sourceSquare !== targetSquare) {
      onPieceDrop(sourceSquare, targetSquare);
    }
  };

  return (
    <div className="relative w-full max-w-[620px] aspect-square rounded-2xl p-2 sm:p-3 bg-white border border-[#E9E6DE] shadow-board select-none transition-all duration-300">
      {/* 8x8 Board Container */}
      <div className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-xl overflow-hidden border border-[#E9E6DE]">
        {displayedRanks.map((rank, rIdx) => {
          return displayedFiles.map((file, fIdx) => {
            const squareName = `${file}${rank}`;

            // Determine if light or dark square
            // In standard algebraic, a1 is dark (rIdx=7, fIdx=0 in normal orientation)
            const fileNum = file.charCodeAt(0) - 97;
            const rankNum = parseInt(rank, 10);
            const isLightSquare = (fileNum + rankNum) % 2 !== 0;

            // Find piece on this square
            const rMatrixIdx = 8 - rankNum;
            const cMatrixIdx = fileNum;
            const squareData = boardMatrix[rMatrixIdx]?.[cMatrixIdx];
            const piece = squareData?.piece;

            // State flags
            const isSelected = selectedSquare === squareName;
            const isLegalMove = legalMoves.includes(squareName);
            const isCaptureTarget = isLegalMove && piece !== null;
            const isLastMoveFrom = lastMove?.from === squareName;
            const isLastMoveTo = lastMove?.to === squareName;
            const isInCheck = inCheckSquare === squareName;
            const isHovered = hoveredSquare === squareName && interactive;

            // Background colors:
            // Light: #F0EDE5
            // Dark: #B7B09F
            let bgColorClass = isLightSquare ? "bg-[#F0EDE5]" : "bg-[#B7B09F]";

            return (
              <div
                key={squareName}
                onMouseEnter={() => setHoveredSquare(squareName)}
                onMouseLeave={() => setHoveredSquare(null)}
                onClick={() => {
                  if (interactive) onSquareClick(squareName);
                }}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, squareName)}
                className={`relative flex items-center justify-center cursor-pointer transition-colors duration-200 ${bgColorClass}`}
                data-square={squareName}
              >
                {/* Last Move Highlight (subtle warm tint) */}
                {(isLastMoveFrom || isLastMoveTo) && (
                  <div className="absolute inset-0 bg-[#D4C3A3]/50 pointer-events-none transition-opacity duration-300" />
                )}

                {/* Selected Square Highlight (soft champagne gold) */}
                {isSelected && (
                  <div className="absolute inset-0 bg-[#B69A65]/35 ring-2 ring-inset ring-[#B69A65] pointer-events-none z-10" />
                )}

                {/* Check Alert on King (subtle red-gold aura) */}
                {isInCheck && (
                  <div className="absolute inset-0 bg-[#C84B4B]/30 ring-2 ring-inset ring-[#C84B4B]/70 animate-pulse pointer-events-none z-10" />
                )}

                {/* Hover subtle glow */}
                {isHovered && !isSelected && (
                  <div className="absolute inset-0 bg-white/15 pointer-events-none" />
                )}

                {/* Legal Move Indicators */}
                {isLegalMove && !piece && (
                  <div className="absolute w-3.5 h-3.5 rounded-full bg-[#B69A65]/50 hover:bg-[#B69A65]/80 pointer-events-none transition-transform hover:scale-125 z-10 shadow-xs" />
                )}

                {isCaptureTarget && (
                  <div className="absolute inset-1 rounded-full ring-3 ring-inset ring-[#B69A65]/70 pointer-events-none z-10 transition-transform scale-95" />
                )}

                {/* The Chess Piece */}
                {piece && (
                  <div
                    draggable={interactive}
                    onDragStart={(e) => handleDragStart(e, squareName, piece)}
                    className={`w-[84%] h-[84%] flex items-center justify-center z-10 transition-transform duration-200 ${
                      draggedSquare === squareName ? "opacity-40 scale-105" : "hover:scale-[1.04]"
                    }`}
                  >
                    <ChessPiece type={piece.type} color={piece.color} />
                  </div>
                )}

                {/* Coordinates (Files on bottom rank, Ranks on left file) */}
                {rIdx === 7 && (
                  <span
                    className={`absolute bottom-1 right-1 text-[10px] font-sans font-semibold pointer-events-none transition-opacity ${
                      isLightSquare ? "text-[#B7B09F]" : "text-[#F0EDE5]"
                    }`}
                  >
                    {file}
                  </span>
                )}
                {fIdx === 0 && (
                  <span
                    className={`absolute top-1 left-1.5 text-[10px] font-sans font-semibold pointer-events-none transition-opacity ${
                      isLightSquare ? "text-[#B7B09F]" : "text-[#F0EDE5]"
                    }`}
                  >
                    {rank}
                  </span>
                )}
              </div>
            );
          });
        })}
      </div>
    </div>
  );
};
