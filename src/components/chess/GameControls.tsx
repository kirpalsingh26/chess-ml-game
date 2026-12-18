import React, { useState } from "react";
import {
  RotateCcw,
  Flag,
  Handshake,
  Repeat,
  Sparkles,
  ChevronDown,
  Clock,
  Cpu,
} from "lucide-react";
import { StockfishDifficulty, STOCKFISH_LEVELS } from "@/lib/stockfish/types";
import { sounds } from "@/lib/sounds";

export type TimeControlOption = "3m" | "5m" | "10m" | "15m" | "30m" | "unlimited";
export type PlayerColorChoice = "w" | "b" | "random";

export type EngineMode =
  | "stockfish"
  | "local"
  | "ai_balanced"
  | "ai_morphy"
  | "ai_fischer"
  | "ai_capablanca";

export const ENGINE_MODES: Record<
  EngineMode,
  { name: string; subtitle: string; tag: string }
> = {
  stockfish: {
    name: "Stockfish WebAssembly",
    subtitle: "Official WASM engine • 7 calibrated levels",
    tag: "Stockfish WASM",
  },
  local: {
    name: "Two Player Local",
    subtitle: "Same-device play • no AI requests",
    tag: "Local",
  },
  ai_balanced: {
    name: "CHECKMATE ML: Balanced Master",
    subtitle: "Ensemble of Datasets B, C & D • ECO book & empirical priors",
    tag: "Unified ML",
  },
  ai_morphy: {
    name: "CHECKMATE ML: Paul Morphy",
    subtitle: "Dataset A • Romantic attacking, tactical sacrifices & king pressure",
    tag: "GM Morphy",
  },
  ai_fischer: {
    name: "CHECKMATE ML: Bobby Fischer",
    subtitle: "Dataset A • Dynamic precision & aggressive centralization",
    tag: "GM Fischer",
  },
  ai_capablanca: {
    name: "CHECKMATE ML: José R. Capablanca",
    subtitle: "Dataset A • Positional harmony & endgame simplification",
    tag: "GM Capablanca",
  },
};

interface GameControlsProps {
  difficulty: StockfishDifficulty;
  onSelectDifficulty: (level: StockfishDifficulty) => void;
  engineMode?: EngineMode;
  onSelectEngineMode?: (mode: EngineMode) => void;
  playerColorChoice: PlayerColorChoice;
  onSelectColorChoice: (color: PlayerColorChoice) => void;
  timeControl: TimeControlOption;
  onSelectTimeControl: (tc: TimeControlOption) => void;
  onNewGame: () => void;
  onResign: () => void;
  onOfferDraw: () => void;
  onUndoMove: () => void;
  onFlipBoard: () => void;
  canUndo: boolean;
  isAiThinking: boolean;
  isEngineReady: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({
  difficulty,
  onSelectDifficulty,
  engineMode = "ai_balanced",
  onSelectEngineMode,
  playerColorChoice,
  onSelectColorChoice,
  timeControl,
  onSelectTimeControl,
  onNewGame,
  onResign,
  onOfferDraw,
  onUndoMove,
  onFlipBoard,
  canUndo,
  isAiThinking,
  isEngineReady,
}) => {
  const [engineDropdownOpen, setEngineDropdownOpen] = useState(false);
  const [diffDropdownOpen, setDiffDropdownOpen] = useState(false);

  const currentEngine = ENGINE_MODES[engineMode] || ENGINE_MODES.ai_balanced;
  const currentLevel = STOCKFISH_LEVELS[difficulty];

  const timeControlLabels: Record<TimeControlOption, string> = {
    "3m": "3 Min Blitz",
    "5m": "5 Min Blitz",
    "10m": "10 Min Rapid",
    "15m": "15 Min Rapid",
    "30m": "30 Min Classical",
    unlimited: "Casual Unlimited",
  };

  const isMlMode = engineMode !== "stockfish" && engineMode !== "local";
  const isLocalMode = engineMode === "local";

  return (
    <div className="w-full flex flex-col gap-3 p-5 bg-white rounded-2xl border border-[#E9E6DE] shadow-luxury-subtle">
      {/* Engine Status Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#E9E6DE]">
        <div className="flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5 text-[#B69A65]" />
          <span className="text-[11px] font-semibold text-[#22221F] uppercase tracking-[0.16em]">
            {isLocalMode ? "Two Player Local" : isMlMode ? "CHECKMATE Unified AI Engine" : "Stockfish WebAssembly"}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-sans font-medium ${
            isMlMode || isEngineReady
              ? "bg-[#6C9277]/15 text-[#6C9277] border border-[#6C9277]/20"
              : "bg-[#B69A65]/15 text-[#B69A65] border border-[#B69A65]/20 animate-pulse"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isMlMode || isEngineReady ? "bg-[#6C9277]" : "bg-[#B69A65]"
            }`}
          />
          {isLocalMode ? "Local Play" : isMlMode ? "Unified ML Active" : isEngineReady ? "WASM Ready" : "Initializing..."}
        </span>
      </div>

      {/* Engine Architecture & Grandmaster Persona Selector */}
      <div className="relative">
        <label className="text-[11px] font-semibold text-[#85837B] uppercase tracking-[0.16em] mb-1.5 flex items-center justify-between">
          <span>AI Engine / Persona</span>
          <span className="text-[9px] text-[#B69A65] tracking-wider uppercase font-semibold">
            {currentEngine.tag}
          </span>
        </label>
        <button
          onClick={() => {
            sounds.playUiClick();
            setEngineDropdownOpen(!engineDropdownOpen);
            setDiffDropdownOpen(false);
          }}
          className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#F8F7F3] hover:bg-[#F0EDE5] rounded-xl border border-[#E9E6DE] transition-all text-left"
        >
          <div>
            <div className="text-xs font-serif font-semibold text-[#22221F] leading-tight flex items-center gap-1.5">
              <span>{currentEngine.name}</span>
            </div>
            <div className="text-[10px] text-[#85837B] font-sans truncate max-w-52.5">
              {currentEngine.subtitle}
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#85837B] transition-transform duration-200 shrink-0 ${
              engineDropdownOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown Menu for AI Personas & Engines */}
        {engineDropdownOpen && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-40 bg-white border border-[#E9E6DE] rounded-xl shadow-luxury-card p-1.5 space-y-1">
            {(Object.keys(ENGINE_MODES) as EngineMode[]).map((key) => {
              const opt = ENGINE_MODES[key];
              const isSelected = key === engineMode;
              return (
                <button
                  key={key}
                  onClick={() => {
                    sounds.playUiClick();
                    onSelectEngineMode?.(key);
                    setEngineDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all ${
                    isSelected
                      ? "bg-[#22221F] text-white"
                      : "hover:bg-[#F8F7F3] text-[#22221F]"
                  }`}
                >
                  <div>
                    <div className="text-xs font-serif font-medium leading-none flex items-center gap-1.5">
                      <span>{opt.name}</span>
                    </div>
                    <div
                      className={`text-[9px] mt-0.5 ${
                        isSelected ? "text-gray-300" : "text-[#85837B]"
                      }`}
                    >
                      {opt.subtitle}
                    </div>
                  </div>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                      isSelected
                        ? "bg-[#B69A65] text-white"
                        : "bg-[#F8F7F3] text-[#85837B] border border-[#E9E6DE]"
                    }`}
                  >
                    {opt.tag}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Stockfish AI Difficulty Selector */}
      {!isLocalMode && (
      <div className="relative">
        <label className="text-[11px] font-semibold text-[#85837B] uppercase tracking-[0.16em] mb-1.5 block">
          AI Difficulty / Strength
        </label>
        <button
          onClick={() => {
            sounds.playUiClick();
            setDiffDropdownOpen(!diffDropdownOpen);
            setEngineDropdownOpen(false);
          }}
          className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#F8F7F3] hover:bg-[#F0EDE5] rounded-xl border border-[#E9E6DE] transition-all text-left"
        >
          <div>
            <div className="text-xs font-serif font-semibold text-[#22221F] leading-tight">
              {currentLevel.name}
            </div>
            <div className="text-[10px] text-[#85837B] font-sans">
              {currentLevel.title} • {currentLevel.estimatedElo}
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#85837B] transition-transform duration-200 ${
              diffDropdownOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown Menu for 7 Tiers */}
        {diffDropdownOpen && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-30 bg-white border border-[#E9E6DE] rounded-xl shadow-luxury-card p-1.5 space-y-1 max-h-64 overflow-y-auto">
            {(Object.keys(STOCKFISH_LEVELS) as StockfishDifficulty[]).map((key) => {
              const level = STOCKFISH_LEVELS[key];
              const isSelected = key === difficulty;
              return (
                <button
                  key={key}
                  onClick={() => {
                    sounds.playUiClick();
                    onSelectDifficulty(key);
                    setDiffDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-all ${
                    isSelected
                      ? "bg-[#22221F] text-white"
                      : "hover:bg-[#F8F7F3] text-[#22221F]"
                  }`}
                >
                  <div>
                    <div className="text-xs font-serif font-medium leading-none">
                      {level.name}
                    </div>
                    <div
                      className={`text-[9px] mt-0.5 ${
                        isSelected ? "text-gray-300" : "text-[#85837B]"
                      }`}
                    >
                      {level.title}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-dmsans font-semibold ${
                      isSelected ? "text-[#B69A65]" : "text-[#85837B]"
                    }`}
                  >
                    {level.estimatedElo}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Match Configuration Toggles (Color & Time Control) */}
      <div className="pt-2 border-t border-[#E9E6DE] space-y-2">
        {!isLocalMode && (
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-[#85837B] uppercase tracking-[0.16em]">
            Play As
          </label>
          <div className="flex items-center gap-1 bg-[#F8F7F3] p-0.5 rounded-lg border border-[#E9E6DE]">
            {(
              [
                { id: "w", label: "White" },
                { id: "random", label: "Random" },
                { id: "b", label: "Black" },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  sounds.playUiClick();
                  onSelectColorChoice(c.id);
                }}
                className={`px-2.5 py-1 rounded text-[10px] font-medium transition-all ${
                  playerColorChoice === c.id
                    ? "bg-white text-[#22221F] shadow-xs font-semibold"
                    : "text-[#85837B] hover:text-[#22221F]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        )}

        <div className="flex items-center justify-between">
          <label className="text-[11px] font-semibold text-[#85837B] uppercase tracking-[0.16em]">
            Time Control
          </label>
          <select
            value={timeControl}
            onChange={(e) => {
              sounds.playUiClick();
              onSelectTimeControl(e.target.value as TimeControlOption);
            }}
            className="text-xs bg-[#F8F7F3] border border-[#E9E6DE] rounded-lg px-2.5 py-1 text-[#22221F] font-medium focus:outline-none focus:border-[#B69A65]"
          >
            {(Object.keys(timeControlLabels) as TimeControlOption[]).map((tc) => (
              <option key={tc} value={tc}>
                {timeControlLabels[tc]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Action: New Match */}
      <button
        onClick={() => {
          sounds.playUiClick();
          onNewGame();
        }}
        className="w-full py-2.5 px-4 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all duration-200 shadow-xs hover:shadow-sm active:scale-[0.985] flex items-center justify-center gap-2 mt-1"
      >
        <Sparkles className="w-3.5 h-3.5 text-[#B69A65]" />
        <span>Commence Match</span>
      </button>

      {/* In-game Secondary Control Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#E9E6DE]">
        <button
          onClick={() => {
            sounds.playUiClick();
            onUndoMove();
          }}
          disabled={!canUndo || isAiThinking}
          className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#22221F] disabled:opacity-35 disabled:pointer-events-none rounded-xl text-xs font-medium transition-all"
          title="Takeback last move"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#85837B]" />
          <span>Takeback</span>
        </button>

        <button
          onClick={() => {
            sounds.playUiClick();
            onFlipBoard();
          }}
          className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#22221F] rounded-xl text-xs font-medium transition-all"
          title="Flip perspective"
        >
          <Repeat className="w-3.5 h-3.5 text-[#85837B]" />
          <span>Flip Board</span>
        </button>

        <button
          onClick={() => {
            sounds.playUiClick();
            onOfferDraw();
          }}
          disabled={isAiThinking}
          className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#22221F] disabled:opacity-35 rounded-xl text-xs font-medium transition-all"
          title="Offer Draw"
        >
          <Handshake className="w-3.5 h-3.5 text-[#85837B]" />
          <span>Offer Draw</span>
        </button>

        <button
          onClick={() => {
            sounds.playUiClick();
            onResign();
          }}
          disabled={isAiThinking}
          className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B7B09F] text-[#85837B] hover:text-[#9A3838] disabled:opacity-35 rounded-xl text-xs font-medium transition-all"
          title="Resign Match"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Resign</span>
        </button>
      </div>

      {/* AI status indicator */}
      {isAiThinking && (
        <div className="flex items-center justify-center gap-2 py-1.5 text-xs text-[#85837B] animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B69A65]" />
          <span className="font-serif italic text-xs">
            {isMlMode
              ? `${currentEngine.name} is calculating strategic move...`
              : "Stockfish is calculating best move..."}
          </span>
        </div>
      )}
    </div>
  );
};
