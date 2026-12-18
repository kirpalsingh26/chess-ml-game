"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Chess, Square, Move } from "chess.js";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { PlayerCard } from "@/components/chess/PlayerCard";
import { MoveHistory, HistoryMove } from "@/components/chess/MoveHistory";
import {
  GameControls,
  TimeControlOption,
  PlayerColorChoice,
  EngineMode,
  ENGINE_MODES,
} from "@/components/chess/GameControls";
import { EvalBar } from "@/components/chess/EvalBar";
import { PromotionModal } from "@/components/chess/PromotionModal";
import { GameOverModal, GameResultInfo } from "@/components/chess/GameOverModal";
import { CoachPanel } from "@/components/coach/CoachPanel";
import { PieceType } from "@/components/chess/ChessPiece";
import {
  StockfishDifficulty,
  STOCKFISH_LEVELS,
  StockfishService,
} from "@/lib/stockfish";
import {
  getBestBotMove,
  evaluateBoard,
  getMaterialDifference,
} from "@/lib/chess-engine";
import { saveGame } from "@/lib/supabase/games-service";
import { sounds } from "@/lib/sounds";
import { Sparkles, MessageSquare } from "lucide-react";

const ACTIVE_GAME_STORAGE_KEY = "checkmate_active_game";

export default function PlayPage() {
  const router = useRouter();

  // Game rules engine
  const [chess] = useState(() => new Chess());
  const [fen, setFen] = useState(chess.fen());
  const [turn, setTurn] = useState<"w" | "b">("w");
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [inCheckSquare, setInCheckSquare] = useState<string | null>(null);

  // Player configuration
  const [playerColorChoice, setPlayerColorChoice] = useState<PlayerColorChoice>("w");
  const [userColor, setUserColor] = useState<"w" | "b">("w");
  const [isFlipped, setIsFlipped] = useState(false);
  const [timeControl, setTimeControl] = useState<TimeControlOption>("10m");

  // History & PGN
  const [moveHistory, setMoveHistory] = useState<HistoryMove[]>([]);
  const [historyViewingIndex, setHistoryViewingIndex] = useState<number>(-1);

  // Engine Mode & Persona Selection (Stockfish vs Datasets A/B/C/D)
  const [engineMode, setEngineMode] = useState<EngineMode>("stockfish");
  const [activeOpening, setActiveOpening] = useState<{ eco: string; name: string } | null>(null);

  // Stockfish AI Worker Service
  const engineRef = useRef<StockfishService | null>(null);
  const [botDifficulty, setBotDifficulty] = useState<StockfishDifficulty>("maximum");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isEngineReady, setIsEngineReady] = useState(false);
  const aiRequestRef = useRef<AbortController | null>(null);
  const aiRequestSequenceRef = useRef(0);
  const [activeGameHydrated, setActiveGameHydrated] = useState(false);

  // Coach Dialog
  const [coachOpen, setCoachOpen] = useState(false);
  const [lastSavedGameId, setLastSavedGameId] = useState<string | null>(null);

  // Timers (seconds)
  const timeControlSeconds: Record<TimeControlOption, number> = {
    "3m": 180,
    "5m": 300,
    "10m": 600,
    "15m": 900,
    "30m": 1800,
    unlimited: 999999,
  };

  const [whiteTime, setWhiteTime] = useState(timeControlSeconds[timeControl]);
  const [blackTime, setBlackTime] = useState(timeControlSeconds[timeControl]);
  const [timerRunning, setTimerRunning] = useState(false);

  // Promotion Dialog State
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
  } | null>(null);

  // Game Over Dialog State
  const [gameResult, setGameResult] = useState<GameResultInfo | null>(null);
  const [gameOverModalOpen, setGameOverModalOpen] = useState(false);

  // Evaluation & Material
  const [evalScore, setEvalScore] = useState(0);
  const [material, setMaterial] = useState(() => getMaterialDifference(chess.fen()));

  useEffect(() => {
    if (!activeGameHydrated) return;
    try {
      localStorage.setItem(ACTIVE_GAME_STORAGE_KEY, JSON.stringify({
        fen: chess.fen(),
        moveHistory,
        userColor,
        isFlipped,
        engineMode,
        botDifficulty,
        timeControl,
        whiteTime,
        blackTime,
        timerRunning,
      }));
    } catch (error) {
      console.warn("[CHECKMATE] Could not save local game", error);
    }
  }, [
    activeGameHydrated,
    chess,
    moveHistory,
    userColor,
    isFlipped,
    engineMode,
    botDifficulty,
    timeControl,
    whiteTime,
    blackTime,
    timerRunning,
  ]);

  // Active viewing FEN
  const currentDisplayedFen =
    historyViewingIndex >= 0 && historyViewingIndex < moveHistory.length
      ? moveHistory[historyViewingIndex].fen
      : fen;

  const currentLevelConfig = STOCKFISH_LEVELS[botDifficulty];

  const opponentInfo = {
    local: {
      name: "Local Two Player",
      title: "Same Device",
      rating: 0,
      avatar: "2P",
    },
    stockfish: {
      name: `Stockfish ${currentLevelConfig.name}`,
      title: currentLevelConfig.title,
      rating: parseInt(currentLevelConfig.estimatedElo.replace(/\D/g, "")) || 2400,
      avatar: "SF",
    },
    ai_balanced: {
      name: "CHECKMATE ML (Balanced)",
      title: "Master Ensemble",
      rating: 2350,
      avatar: "ML",
    },
    ai_morphy: {
      name: "Paul Morphy (CHECKMATE ML)",
      title: "Attacking GM",
      rating: 2450,
      avatar: "PM",
    },
    ai_fischer: {
      name: "Bobby Fischer (CHECKMATE ML)",
      title: "Dynamic GM",
      rating: 2785,
      avatar: "BF",
    },
    ai_capablanca: {
      name: "José R. Capablanca (CHECKMATE ML)",
      title: "Positional GM",
      rating: 2725,
      avatar: "JC",
    },
  }[engineMode] || {
    name: "CHECKMATE AI",
    title: "Master",
    rating: 2400,
    avatar: "AI",
  };

  // Initialize Stockfish Web Worker
  useEffect(() => {
    const engine = new StockfishService();
    engineRef.current = engine;

    engine
      .init()
      .then(() => {
        setIsEngineReady(true);
      })
      .catch((err) => {
        console.warn("[Stockfish init notice]", err);
        setIsEngineReady(true);
      });

    return () => {
      engine.terminate();
    };
  }, []);

  // Helper to locate King in check
  const getKingInCheckSquare = useCallback((game: Chess): string | null => {
    if (!game.inCheck()) return null;
    const currentTurn = game.turn();
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === "k" && piece.color === currentTurn) {
          const file = String.fromCharCode(97 + c);
          const rank = 8 - r;
          return `${file}${rank}`;
        }
      }
    }
    return null;
  }, []);

  // Update check status and game evaluation
  const updateBoardMeta = useCallback(
    (game: Chess) => {
      setTurn(game.turn());
      setFen(game.fen());
      setEvalScore(evaluateBoard(game));
      setMaterial(getMaterialDifference(game.fen()));
      setInCheckSquare(getKingInCheckSquare(game));
    },
    [getKingInCheckSquare]
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem(ACTIVE_GAME_STORAGE_KEY);
      if (stored) {
        const saved = JSON.parse(stored);
        chess.reset();

        if (Array.isArray(saved.moveHistory)) {
          const restoredHistory: HistoryMove[] = [];
          for (const move of saved.moveHistory) {
            if (typeof move.san === "string") {
              try {
                const played = chess.move(move.san);
                if (played) restoredHistory.push(move);
              } catch {
                break;
              }
            }
          }
          setMoveHistory(restoredHistory);
          const last = restoredHistory[restoredHistory.length - 1];
          setLastMove(last ? { from: last.from, to: last.to } : null);
        }
        if (typeof saved.fen === "string") {
          try {
            if (chess.fen() !== saved.fen) chess.load(saved.fen);
          } catch {
            // Keep the move-derived FEN if the stored FEN is malformed.
          }
        }

        if (saved.userColor === "w" || saved.userColor === "b") {
          setUserColor(saved.userColor);
          setIsFlipped(saved.isFlipped === true || saved.userColor === "b");
        }
        if (typeof saved.engineMode === "string") setEngineMode(saved.engineMode as EngineMode);
        if (typeof saved.botDifficulty === "string") setBotDifficulty(saved.botDifficulty as StockfishDifficulty);
        if (typeof saved.timeControl === "string") setTimeControl(saved.timeControl as TimeControlOption);
        if (Number.isFinite(saved.whiteTime)) setWhiteTime(saved.whiteTime);
        if (Number.isFinite(saved.blackTime)) setBlackTime(saved.blackTime);
        if (typeof saved.timerRunning === "boolean") setTimerRunning(saved.timerRunning);
        updateBoardMeta(chess);
      }
    } catch (error) {
      console.warn("[CHECKMATE] Could not restore local game", error);
      localStorage.removeItem(ACTIVE_GAME_STORAGE_KEY);
    } finally {
      setActiveGameHydrated(true);
    }
  }, [chess, updateBoardMeta]);

  // Check game over conditions & save record
  const evaluateGameOver = useCallback(
    (game: Chess) => {
      if (game.isGameOver()) {
        setTimerRunning(false);
        sounds.playGameEnd();

        let winner: "w" | "b" | "draw" | null = null;
        let reason = "Game concluded";
        let playerWon = false;

        if (game.isCheckmate()) {
          winner = game.turn() === "w" ? "b" : "w";
          reason = `Checkmate. ${winner === "w" ? "White" : "Black"} delivers the decisive blow.`;
          playerWon = winner === userColor;
        } else if (game.isStalemate()) {
          winner = "draw";
          reason = "Stalemate. No legal moves remain.";
        } else if (game.isThreefoldRepetition()) {
          winner = "draw";
          reason = "Draw by threefold repetition.";
        } else if (game.isInsufficientMaterial()) {
          winner = "draw";
          reason = "Draw by insufficient material.";
        } else if (game.isDraw()) {
          winner = "draw";
          reason = "Draw by the 50-move rule.";
        }

        const recordResult = playerWon ? "win" : winner === "draw" ? "draw" : "loss";

        // Save game record to Supabase
        const isMl = engineMode !== "stockfish";
        const opponentName = isMl
          ? ENGINE_MODES[engineMode]?.name || "Unified ML Engine"
          : `Stockfish (${currentLevelConfig.name})`;

        saveGame({
          user_id: "guest",
          opponent_type: "stockfish",
          opponent_name: opponentName,
          difficulty: botDifficulty,
          player_color: userColor,
          result: recordResult,
          time_control: timeControl,
          pgn: game.pgn() || "1. e4",
          final_fen: game.fen(),
          duration_seconds: Math.max(
            10,
            timeControlSeconds[timeControl] - (userColor === "w" ? whiteTime : blackTime)
          ),
        }).then((saved) => {
          setLastSavedGameId(saved.id);
        });

        setGameResult({
          winner,
          reason,
          ratingDelta: playerWon ? +12 : winner === "draw" ? +2 : -8,
          playerWon,
        });
        setGameOverModalOpen(true);
        return true;
      }
      return false;
    },
    [userColor, currentLevelConfig, botDifficulty, engineMode, timeControl, timeControlSeconds, whiteTime, blackTime]
  );

  // Clock countdown timer
  useEffect(() => {
    if (!timerRunning || chess.isGameOver() || timeControl === "unlimited") return;

    const interval = setInterval(() => {
      if (chess.turn() === "w") {
        setWhiteTime((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            setGameResult({
              winner: "b",
              reason: "White ran out of time.",
              ratingDelta: userColor === "w" ? -10 : +10,
              playerWon: userColor === "b",
            });
            setGameOverModalOpen(true);
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            setGameResult({
              winner: "w",
              reason: "Black ran out of time.",
              ratingDelta: userColor === "b" ? -10 : +10,
              playerWon: userColor === "w",
            });
            setGameOverModalOpen(true);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning, chess, timeControl, userColor]);

  // Execute AI move (Stockfish WASM or Unified ML Personas)
  const triggerAiMove = useCallback(async () => {
    if (engineMode === "local") return;
    if (chess.isGameOver() || chess.turn() === userColor || isAiThinking) return;

    aiRequestRef.current?.abort();
    const controller = new AbortController();
    aiRequestRef.current = controller;
    const requestSequence = ++aiRequestSequenceRef.current;
    const requestFen = chess.fen();
    setIsAiThinking(true);

    try {
      let chosenMoveUci = "";

      // 1. If an ML Persona / Engine is selected, query the Unified AI microservice
      if (engineMode.startsWith("ai_")) {
        const personaKey = engineMode.replace("ai_", "");
        try {
          const res = await fetch("/api/ai/move", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fen: requestFen,
              moves: moveHistory.map((m) => m.san),
              persona: personaKey,
              difficulty: botDifficulty,
              time_limit_ms: 1000,
            }),
            signal: controller.signal,
          });
          if (res.ok && requestSequence === aiRequestSequenceRef.current && chess.fen() === requestFen) {
            const data = await res.json();
            if (data.move) {
              chosenMoveUci = data.move;
              if (data.opening) {
                setActiveOpening(data.opening);
              }
              if (data.eval_cp !== undefined) {
                setEvalScore(data.eval_cp);
              }
            }
          }
        } catch (err) {
          console.warn("[Unified ML Engine fetch notice]", err);
        }
      }

      // 2. If Stockfish WASM mode or if ML microservice did not respond, use Stockfish worker
      if (!chosenMoveUci && engineRef.current) {
        try {
          const result = await engineRef.current.getBestMove(
            chess.fen(),
            botDifficulty,
            (liveEval) => {
              if (liveEval.scoreCp !== null) {
                setEvalScore(liveEval.scoreCp);
              }
            }
          );
          chosenMoveUci = result.bestMove;
        } catch {
          const fallback = getBestBotMove(chess.fen(), "master");
          if (fallback.move) {
            chosenMoveUci = `${fallback.move.from}${fallback.move.to}${
              fallback.move.promotion || ""
            }`;
          }
        }
      }

      if (chosenMoveUci && chosenMoveUci.length >= 4) {
        const from = chosenMoveUci.slice(0, 2) as Square;
        const to = chosenMoveUci.slice(2, 4) as Square;
        const promotion =
          chosenMoveUci.length > 4 ? (chosenMoveUci[4] as PieceType) : undefined;
        const isLegal = chess.moves({ verbose: true }).some((move) =>
          move.from === from &&
          move.to === to &&
          (!promotion || move.promotion === promotion)
        );
        if (!isLegal) {
          console.warn("[CHECKMATE] Ignored illegal AI move", chosenMoveUci);
          return;
        }

        const moveResult = chess.move({
          from,
          to,
          promotion: promotion || "q",
        });

        if (moveResult) {
          if (moveResult.captured) {
            sounds.playCapture();
          } else if (chess.inCheck()) {
            sounds.playCheck();
          } else {
            sounds.playMove();
          }

          setLastMove({ from: moveResult.from, to: moveResult.to });
          setMoveHistory((prev) => [
            ...prev,
            {
              san: moveResult.san,
              from: moveResult.from,
              to: moveResult.to,
              fen: chess.fen(),
              piece: moveResult.piece,
            },
          ]);
          setHistoryViewingIndex(-1);
          updateBoardMeta(chess);
          evaluateGameOver(chess);
        }
      }
    } finally {
      setIsAiThinking(false);
    }
  }, [chess, userColor, isAiThinking, engineMode, moveHistory, botDifficulty, updateBoardMeta, evaluateGameOver]);

  useEffect(() => {
    if (!activeGameHydrated || chess.isGameOver()) return;
    if (engineMode === "local") return;
    if (chess.turn() !== userColor) {
      const timer = window.setTimeout(triggerAiMove, 400);
      return () => window.clearTimeout(timer);
    }
  }, [activeGameHydrated, chess, userColor, engineMode, triggerAiMove]);

  // Handle human move execution
  const executeMove = useCallback(
    (from: string, to: string, promotionPiece?: PieceType) => {
      try {
        const moveAttempt = chess.move({
          from: from as Square,
          to: to as Square,
          promotion: promotionPiece || "q",
        });

        if (moveAttempt) {
          if (moveAttempt.captured) {
            sounds.playCapture();
          } else if (chess.inCheck()) {
            sounds.playCheck();
          } else {
            sounds.playMove();
          }

          if (!timerRunning && timeControl !== "unlimited") {
            setTimerRunning(true);
          }

          setLastMove({ from, to });
          setSelectedSquare(null);
          setLegalMoves([]);
          setMoveHistory((prev) => [
            ...prev,
            {
              san: moveAttempt.san,
              from: moveAttempt.from,
              to: moveAttempt.to,
              fen: chess.fen(),
              piece: moveAttempt.piece,
            },
          ]);
          setHistoryViewingIndex(-1);

          updateBoardMeta(chess);

          evaluateGameOver(chess);
        }
      } catch {
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    },
    [chess, timerRunning, timeControl, userColor, engineMode, updateBoardMeta, evaluateGameOver, triggerAiMove]
  );

  const isPawnPromotion = (from: string, to: string): boolean => {
    const piece = chess.get(from as Square);
    if (!piece || piece.type !== "p") return false;
    const isWhitePawn = piece.color === "w" && to.endsWith("8");
    const isBlackPawn = piece.color === "b" && to.endsWith("1");
    return isWhitePawn || isBlackPawn;
  };

  const handleSquareClick = (square: string) => {
    if (historyViewingIndex !== -1) {
      setHistoryViewingIndex(-1);
    }

    const isHumanTurn = engineMode === "local" || chess.turn() === userColor;
    if (chess.isGameOver() || isAiThinking || !isHumanTurn) {
      return;
    }

    if (selectedSquare) {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        setLegalMoves([]);
        return;
      }

      if (legalMoves.includes(square)) {
        if (isPawnPromotion(selectedSquare, square)) {
          setPendingPromotion({ from: selectedSquare, to: square });
          return;
        }
        executeMove(selectedSquare, square);
        return;
      }
    }

    const piece = chess.get(square as Square);
    if (piece && (engineMode === "local" ? piece.color === chess.turn() : piece.color === userColor)) {
      sounds.playUiClick();
      setSelectedSquare(square);
      const moves = chess.moves({ square: square as Square, verbose: true });
      setLegalMoves(moves.map((m) => m.to));
    } else {
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  };

  const handlePieceDrop = (from: string, to: string) => {
    if (historyViewingIndex !== -1) {
      setHistoryViewingIndex(-1);
    }
    const isHumanTurn = engineMode === "local" || chess.turn() === userColor;
    if (chess.isGameOver() || isAiThinking || !isHumanTurn) {
      return;
    }
    const sourcePiece = chess.get(from as Square);
    if (!sourcePiece || (engineMode === "local" ? sourcePiece.color !== chess.turn() : sourcePiece.color !== userColor)) {
      return;
    }

    const moves = chess.moves({ square: from as Square, verbose: true });
    const isLegal = moves.some((m) => m.to === to);
    if (!isLegal) return;

    if (isPawnPromotion(from, to)) {
      setPendingPromotion({ from, to });
      return;
    }

    executeMove(from, to);
  };

  const handleUndoMove = () => {
    if (moveHistory.length < 1 || isAiThinking) return;
    if (engineRef.current) engineRef.current.stop();

    chess.undo();
    if (engineMode !== "local" && moveHistory.length >= 2) {
      chess.undo();
    }

    const undoCount = engineMode === "local" ? 1 : 2;
    const updatedHistory = moveHistory.slice(0, -undoCount);
    setMoveHistory(updatedHistory);
    setHistoryViewingIndex(-1);
    setSelectedSquare(null);
    setLegalMoves([]);

    const previousMove =
      updatedHistory.length > 0 ? updatedHistory[updatedHistory.length - 1] : null;
    setLastMove(previousMove ? { from: previousMove.from, to: previousMove.to } : null);

    updateBoardMeta(chess);
  };

  const handleNewGame = useCallback(() => {
    aiRequestRef.current?.abort();
    aiRequestSequenceRef.current += 1;
    localStorage.removeItem(ACTIVE_GAME_STORAGE_KEY);
    if (engineRef.current) {
      engineRef.current.stop();
    }

    chess.reset();
    setFen(chess.fen());
    setTurn("w");
    setSelectedSquare(null);
    setLegalMoves([]);
    setLastMove(null);
    setInCheckSquare(null);
    setMoveHistory([]);
    setHistoryViewingIndex(-1);

    const chosenColor =
      playerColorChoice === "random"
        ? Math.random() < 0.5
          ? "w"
          : "b"
        : playerColorChoice;

    setUserColor(chosenColor);
    setIsFlipped(chosenColor === "b");

    const totalSec = timeControlSeconds[timeControl];
    setWhiteTime(totalSec);
    setBlackTime(totalSec);
    setTimerRunning(false);
    setGameOverModalOpen(false);
    setGameResult(null);
    setLastSavedGameId(null);
    setEvalScore(0);
    setActiveOpening(null);
    setMaterial(getMaterialDifference(chess.fen()));

    if (chosenColor === "b") {
      setTimeout(() => {
        triggerAiMove();
      }, 400);
    }
  }, [chess, playerColorChoice, timeControl, triggerAiMove, timeControlSeconds]);

  const handleOfferDraw = () => {
    const isEven = Math.abs(evalScore) <= 60;
    if (isEven && moveHistory.length > 20) {
      sounds.playGameEnd();
      setTimerRunning(false);
      setGameResult({
        winner: "draw",
        reason: engineMode === "local"
          ? "The position is balanced. Draw accepted."
          : `${opponentInfo.name} acknowledges the balanced equilibrium and accepts the draw.`,
        ratingDelta: +2,
        playerWon: false,
      });
      setGameOverModalOpen(true);
    } else {
      sounds.playUiClick();
      alert(engineMode === "local"
        ? "The draw offer was not accepted."
        : `${opponentInfo.name} declines the draw offer and continues.`);
    }
  };

  const handleResign = () => {
    if (engineRef.current) engineRef.current.stop();
    sounds.playGameEnd();
    setTimerRunning(false);
    setGameResult({
      winner: userColor === "w" ? "b" : "w",
      reason: engineMode === "local"
        ? `${userColor === "w" ? "White" : "Black"} resigns.`
        : `You offered your noble resignation. Victory to ${opponentInfo.name}.`,
      ratingDelta: -10,
      playerWon: false,
    });
    setGameOverModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-[#E9E6DE] gap-2">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#22221F]">
              Match Room
            </h1>
            <p className="text-xs text-[#85837B] font-sans mt-0.5">
              {engineMode === "stockfish"
                ? `Stockfish WebAssembly • UCI Protocol • ${currentLevelConfig.name} (${currentLevelConfig.estimatedElo})`
                : engineMode === "local"
                  ? "Two Player Local • Same Device"
                  : `${opponentInfo.name} • ${opponentInfo.title} • Rating ${opponentInfo.rating}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                sounds.playUiClick();
                setCoachOpen(!coachOpen);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F8F7F3] border border-[#E9E6DE] hover:border-[#B69A65] text-xs font-sans text-[#22221F] shadow-xs transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B69A65]" />
              <span className="font-medium">AI Coach</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E9E6DE] text-xs font-dmsans text-[#85837B]">
              <span
                className={`w-2 h-2 rounded-full ${
                  chess.turn() === "w" ? "bg-[#B69A65]" : "bg-[#22221F]"
                }`}
              />
              {engineMode === "local"
                ? `${chess.turn() === "w" ? "White" : "Black"} to move`
                : chess.turn() === userColor
                  ? "Your move"
                  : `${opponentInfo.avatar} calculating`}
            </span>

            {inCheckSquare && (
              <span className="px-2.5 py-1 rounded-full bg-[#9A3838]/10 text-[#9A3838] border border-[#9A3838]/20 text-xs font-sans font-semibold animate-pulse">
                Check
              </span>
            )}
          </div>
        </div>

        {/* 3-Column Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Evaluation Bar */}
          <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-center h-135 bg-white rounded-2xl border border-[#E9E6DE] p-3 shadow-luxury-subtle">
            <span className="text-[10px] font-sans font-semibold text-[#85837B] uppercase tracking-wider mb-2">
              Eval
            </span>
            <div className="flex-1 w-full flex items-center justify-center">
              <EvalBar score={evalScore} isFlipped={isFlipped} />
            </div>
            <span className="text-[9px] text-[#85837B] font-sans mt-2">
              {engineMode === "stockfish" ? "Stockfish" : opponentInfo.avatar}
            </span>
          </div>

          {/* Center Column: The Board with Player Cards */}
          <div className="lg:col-span-7 flex flex-col items-center gap-3.5">
            {/* Top Player (Opponent) */}
            <PlayerCard
              name={opponentInfo.name}
              title={opponentInfo.title}
              rating={opponentInfo.rating}
              avatarText={opponentInfo.avatar}
              color={userColor === "w" ? "b" : "w"}
              timeRemainingSeconds={userColor === "w" ? blackTime : whiteTime}
              isActiveTurn={chess.turn() !== userColor}
              capturedPieces={userColor === "w" ? material.whiteCaptured : material.blackCaptured}
              materialDiff={
                userColor === "w"
                  ? material.difference < 0
                    ? Math.abs(material.difference)
                    : undefined
                  : material.difference > 0
                  ? material.difference
                  : undefined
              }
              isAi={true}
            />

            {/* Opening Theory Badge when available */}
            {activeOpening && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-[#E9E6DE] rounded-full text-xs font-sans text-[#85837B] shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B69A65]" />
                <span className="font-semibold text-[#22221F]">{activeOpening.eco}</span>
                <span>•</span>
                <span className="text-[#22221F] font-serif truncate max-w-xs">{activeOpening.name}</span>
              </div>
            )}

            {/* Chessboard */}
            <div className="w-full flex justify-center py-1">
              <ChessBoard
                fen={currentDisplayedFen}
                turn={turn}
                isFlipped={isFlipped}
                selectedSquare={historyViewingIndex === -1 ? selectedSquare : null}
                legalMoves={historyViewingIndex === -1 ? legalMoves : []}
                lastMove={lastMove}
                inCheckSquare={inCheckSquare}
                onSquareClick={handleSquareClick}
                onPieceDrop={handlePieceDrop}
                interactive={
                  historyViewingIndex === -1 &&
                  !isAiThinking &&
                  (engineMode === "local" || chess.turn() === userColor)
                }
              />
            </div>

            {/* Bottom Player (User) */}
            <PlayerCard
              name="Guest Player"
              title="CM"
              rating={1845}
              avatarText="GP"
              color={userColor}
              timeRemainingSeconds={userColor === "w" ? whiteTime : blackTime}
              isActiveTurn={chess.turn() === userColor}
              capturedPieces={userColor === "w" ? material.blackCaptured : material.whiteCaptured}
              materialDiff={
                userColor === "w"
                  ? material.difference > 0
                    ? material.difference
                    : undefined
                  : material.difference < 0
                  ? Math.abs(material.difference)
                  : undefined
              }
            />
          </div>

          {/* Right Column: Move History & Controls */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <MoveHistory
              moves={moveHistory}
              currentMoveIndex={
                historyViewingIndex === -1 ? moveHistory.length - 1 : historyViewingIndex
              }
              onSelectMove={(idx) => setHistoryViewingIndex(idx)}
              pgn={chess.pgn()}
            />

            <GameControls
              difficulty={botDifficulty}
              onSelectDifficulty={(diff) => setBotDifficulty(diff)}
              engineMode={engineMode}
              onSelectEngineMode={(mode) => setEngineMode(mode)}
              playerColorChoice={playerColorChoice}
              onSelectColorChoice={(col) => setPlayerColorChoice(col)}
              timeControl={timeControl}
              onSelectTimeControl={(tc) => {
                setTimeControl(tc);
                const s = timeControlSeconds[tc];
                setWhiteTime(s);
                setBlackTime(s);
              }}
              onNewGame={handleNewGame}
              onResign={handleResign}
              onOfferDraw={handleOfferDraw}
              onUndoMove={handleUndoMove}
              onFlipBoard={() => setIsFlipped(!isFlipped)}
              canUndo={moveHistory.length >= (engineMode === "local" ? 1 : 2)}
              isAiThinking={isAiThinking}
              isEngineReady={isEngineReady}
            />
          </div>
        </div>
      </main>

      {/* Pawn Promotion Modal */}
      <PromotionModal
        isOpen={pendingPromotion !== null}
        color={chess.turn()}
        onSelectPiece={(piece) => {
          if (pendingPromotion) {
            executeMove(pendingPromotion.from, pendingPromotion.to, piece);
            setPendingPromotion(null);
          }
        }}
        onCancel={() => {
          setPendingPromotion(null);
          setSelectedSquare(null);
          setLegalMoves([]);
        }}
      />

      {/* Game Over Modal */}
      <GameOverModal
        isOpen={gameOverModalOpen}
        result={gameResult}
        onNewGame={handleNewGame}
        onReviewBoard={() => setGameOverModalOpen(false)}
        onAnalyze={() => {
          router.push(`/analysis?gameId=${lastSavedGameId || ""}`);
        }}
      />

      {/* Floating Conversational AI Coach Panel */}
      <CoachPanel
        isOpen={coachOpen}
        onClose={() => setCoachOpen(false)}
        fen={fen}
        movePlayed={lastMove ? `${lastMove.from}${lastMove.to}` : undefined}
        engineEval={evalScore}
        engineBestMove={undefined}
      />

      <Footer />
    </div>
  );
}
