import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Copy, Check } from "lucide-react";
import { sounds } from "@/lib/sounds";

export interface HistoryMove {
  san: string;
  from: string;
  to: string;
  fen: string;
  piece: string;
}

interface MoveHistoryProps {
  moves: HistoryMove[];
  currentMoveIndex: number; // -1 means starting position, moves.length - 1 means latest
  onSelectMove: (index: number) => void;
  pgn: string;
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({
  moves,
  currentMoveIndex,
  onSelectMove,
  pgn,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  // Group moves into turns: [{ turn: 1, white: move0, black: move1 }, ...]
  const turnRows: { turn: number; white: HistoryMove; whiteIdx: number; black?: HistoryMove; blackIdx?: number }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    turnRows.push({
      turn: Math.floor(i / 2) + 1,
      white: moves[i],
      whiteIdx: i,
      black: moves[i + 1],
      blackIdx: i + 1,
    });
  }

  // Auto-scroll to bottom on new move
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [moves.length]);

  const copyPgn = async () => {
    sounds.playUiClick();
    try {
      await navigator.clipboard.writeText(pgn || "1. e4 e5");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = pgn || "1. e4 e5";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full flex flex-col h-85 lg:h-100 bg-white rounded-2xl border border-[#E9E6DE] shadow-luxury-subtle overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E9E6DE] flex items-center justify-between bg-[#F8F7F3]/40">
        <div className="flex items-center gap-2">
          <span className="font-serif text-sm font-semibold tracking-wide text-[#22221F]">
            Notation & Sequence
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-dmsans font-medium text-[#85837B] bg-[#E9E6DE]/60">
            {moves.length} ply
          </span>
        </div>

        <button
          onClick={copyPgn}
          aria-label="Copy PGN notation"
          className="flex items-center gap-1.5 text-xs text-[#85837B] hover:text-[#22221F] transition-colors px-2 py-1 rounded-lg hover:bg-white border border-transparent hover:border-[#E9E6DE]"
          title="Copy PGN"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#6C9277]" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="text-[11px] font-sans">{copied ? "Copied" : "PGN"}</span>
        </button>
      </div>

      {/* Move list */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-4 py-2 space-y-0.5 text-xs font-dmsans scroll-smooth"
      >
        {turnRows.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#85837B]">
            <p className="font-serif italic text-sm text-[#85837B]">The game awaits the opening gesture.</p>
            <p className="text-[11px] mt-1 text-[#85837B]/70">White begins.</p>
          </div>
        ) : (
          turnRows.map((row) => {
            const isWhiteSelected = currentMoveIndex === row.whiteIdx;
            const isBlackSelected = currentMoveIndex === row.blackIdx;

            return (
              <div
                key={row.turn}
                className="grid grid-cols-12 py-1 px-2 rounded-lg items-center hover:bg-[#F8F7F3]/60 transition-colors"
              >
                {/* Turn number */}
                <div className="col-span-2 text-[#85837B] font-medium text-[11px]">
                  {row.turn}.
                </div>

                {/* White Move */}
                <div className="col-span-5">
                  <button
                    onClick={() => {
                      sounds.playUiClick();
                      onSelectMove(row.whiteIdx);
                    }}
                    className={`w-full text-left px-2 py-1 rounded-md transition-all font-medium ${
                      isWhiteSelected
                        ? "bg-[#22221F] text-white shadow-xs"
                        : "text-[#22221F] hover:bg-[#F0EDE5]"
                    }`}
                  >
                    {row.white.san}
                  </button>
                </div>

                {/* Black Move */}
                <div className="col-span-5">
                  {row.black ? (
                    <button
                      onClick={() => {
                        sounds.playUiClick();
                        onSelectMove(row.blackIdx!);
                      }}
                      className={`w-full text-left px-2 py-1 rounded-md transition-all font-medium ${
                        isBlackSelected
                          ? "bg-[#22221F] text-white shadow-xs"
                          : "text-[#22221F] hover:bg-[#F0EDE5]"
                      }`}
                    >
                      {row.black.san}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* History Navigation Bar */}
      <div className="px-4 py-2.5 border-t border-[#E9E6DE] bg-[#F8F7F3]/40 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              sounds.playUiClick();
              onSelectMove(-1);
            }}
            disabled={currentMoveIndex === -1}
            aria-label="First move"
            className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Start"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              sounds.playUiClick();
              onSelectMove(Math.max(-1, currentMoveIndex - 1));
            }}
            disabled={currentMoveIndex === -1}
            aria-label="Previous move"
            className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <span className="text-[11px] font-sans text-[#85837B]">
          {currentMoveIndex === -1
            ? "Start Position"
            : currentMoveIndex === moves.length - 1
            ? "Current Position"
            : `Move ${Math.floor(currentMoveIndex / 2) + 1} of ${Math.ceil(moves.length / 2)}`}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              sounds.playUiClick();
              onSelectMove(Math.min(moves.length - 1, currentMoveIndex + 1));
            }}
            disabled={currentMoveIndex === moves.length - 1}
            aria-label="Next move"
            className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              sounds.playUiClick();
              onSelectMove(moves.length - 1);
            }}
            disabled={currentMoveIndex === moves.length - 1}
            aria-label="Last move"
            className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-all"
            title="Latest"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
