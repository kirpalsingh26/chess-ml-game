"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import {
  analyzeFullGame,
  GameAnalysisResult,
  AnalyzedMove,
  MoveClassification,
} from "@/lib/analysis/game-analyzer";
import { getGameById, getUserGames, GameRow } from "@/lib/supabase/games-service";
import { sounds } from "@/lib/sounds";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  TrendingUp,
  AlertTriangle,
  XCircle,
  HelpCircle,
  CheckCircle,
  Award,
  Play,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

function AnalysisContent() {
  const searchParams = useSearchParams();
  const gameIdParam = searchParams.get("gameId");

  const [games, setGames] = useState<GameRow[]>([]);
  const [selectedGame, setSelectedGame] = useState<GameRow | null>(null);
  const [customPgn, setCustomPgn] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<GameAnalysisResult | null>(null);
  const [selectedMoveIndex, setSelectedMoveIndex] = useState<number>(-1);

  // Load games from database or local storage
  useEffect(() => {
    getUserGames().then((list) => {
      setGames(list);
      if (gameIdParam) {
        const found = list.find((g) => g.id === gameIdParam);
        if (found) {
          setSelectedGame(found);
          runAnalysis(found.pgn);
        }
      } else if (list.length > 0) {
        setSelectedGame(list[0]);
        runAnalysis(list[0].pgn);
      } else {
        // Fallback sample game (Kasparov vs Topalov opening)
        const samplePgn = "1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7 8. Bh6 Bxh6 9. Qxh6 Bb7";
        runAnalysis(samplePgn);
      }
    });
  }, [gameIdParam]);

  const runAnalysis = async (pgn: string) => {
    sounds.playUiClick();
    setIsAnalyzing(true);
    setProgress(0);
    setAnalysisResult(null);

    try {
      const result = await analyzeFullGame(pgn, (pct) => {
        setProgress(pct);
      });
      setAnalysisResult(result);
      setSelectedMoveIndex(result.moves.length > 0 ? 0 : -1);
    } catch (e) {
      console.error("Analysis error", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const currentMove: AnalyzedMove | undefined =
    analysisResult && selectedMoveIndex >= 0
      ? analysisResult.moves[selectedMoveIndex]
      : undefined;

  const currentFen = currentMove
    ? currentMove.fenAfter
    : "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  const getBadgeStyle = (classification: MoveClassification) => {
    switch (classification) {
      case "best":
        return "bg-[#6C9277]/15 text-[#6C9277] border-[#6C9277]/30";
      case "excellent":
      case "good":
        return "bg-[#B69A65]/15 text-[#B69A65] border-[#B69A65]/30";
      case "inaccuracy":
        return "bg-[#D8C18E]/25 text-[#9A7C4A] border-[#D8C18E]/40";
      case "mistake":
        return "bg-[#C46A4A]/15 text-[#C46A4A] border-[#C46A4A]/30";
      case "blunder":
        return "bg-[#9A3838]/15 text-[#9A3838] border-[#9A3838]/30";
      default:
        return "bg-[#85837B]/15 text-[#85837B] border-[#85837B]/30";
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-between selection:bg-[#B69A65]/20">
      <Navbar />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 space-y-8">
        {/* Title Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E9E6DE] pb-5 gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E9E6DE] shadow-xs text-xs font-sans text-[#85837B] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#B69A65]" />
              <span className="uppercase text-[10px] tracking-widest font-semibold text-[#22221F]">
                Stockfish Engine Review
              </span>
            </div>
            <h1 className="font-serif text-3xl font-medium text-[#22221F]">
              Match Analysis & Diagnostics
            </h1>
            <p className="text-xs text-[#85837B] font-sans mt-0.5">
              Deep evaluation of every move, tactical swings, accuracy percentiles, and best move alternatives.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/play"
              onClick={() => sounds.playUiClick()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#22221F] hover:bg-[#333330] text-white rounded-xl text-xs font-medium tracking-wide transition-all shadow-xs"
            >
              <Play className="w-3.5 h-3.5 text-[#B69A65]" />
              <span>Back to Match</span>
            </Link>
          </div>
        </div>

        {/* Loading Progress State */}
        {isAnalyzing && (
          <div className="bg-white border border-[#E9E6DE] rounded-2xl p-6 sm:p-8 shadow-luxury-subtle space-y-3 text-center">
            <div className="flex items-center justify-between text-xs font-sans text-[#85837B]">
              <span className="font-semibold text-[#22221F]">Stockfish Analyzing Positions</span>
              <span className="font-dmsans font-semibold text-[#B69A65]">{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F0EDE5] overflow-hidden">
              <div
                className="h-full bg-[#22221F] rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[11px] text-[#85837B] font-sans">
              Calculating centipawn trajectories, blunders, and master move alternatives...
            </p>
          </div>
        )}

        {/* SUMMARY ACCURACY & METRICS CARDS */}
        {analysisResult && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* White Accuracy */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 shadow-luxury-subtle">
              <span className="text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider block mb-1">
                White Accuracy
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-dmsans text-3xl font-bold text-[#22221F]">
                  {analysisResult.whiteAccuracy}%
                </span>
                <span className="text-xs text-[#85837B] font-sans">
                  {analysisResult.whiteAcpl} ACPL
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#85837B] font-sans mt-2 pt-2 border-t border-[#E9E6DE]">
                <span>{analysisResult.whiteBlunders} Blunders</span>
                <span>•</span>
                <span>{analysisResult.whiteMistakes} Mistakes</span>
              </div>
            </div>

            {/* Black Accuracy */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 shadow-luxury-subtle">
              <span className="text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider block mb-1">
                Black Accuracy
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-dmsans text-3xl font-bold text-[#22221F]">
                  {analysisResult.blackAccuracy}%
                </span>
                <span className="text-xs text-[#85837B] font-sans">
                  {analysisResult.blackAcpl} ACPL
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#85837B] font-sans mt-2 pt-2 border-t border-[#E9E6DE]">
                <span>{analysisResult.blackBlunders} Blunders</span>
                <span>•</span>
                <span>{analysisResult.blackMistakes} Mistakes</span>
              </div>
            </div>

            {/* Total Blunders & Inaccuracies */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 shadow-luxury-subtle">
              <span className="text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider block mb-1">
                Critical Swings
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-dmsans text-3xl font-bold text-[#22221F]">
                  {analysisResult.whiteBlunders + analysisResult.blackBlunders}
                </span>
                <span className="text-xs text-[#9A3838] font-sans font-semibold">
                  Total Blunders
                </span>
              </div>
              <span className="text-[11px] text-[#85837B] font-sans block mt-2 pt-2 border-t border-[#E9E6DE]">
                {analysisResult.whiteInaccuracies + analysisResult.blackInaccuracies} minor inaccuracies
              </span>
            </div>

            {/* Evaluation Trajectory */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 shadow-luxury-subtle">
              <span className="text-[11px] font-sans font-semibold text-[#85837B] uppercase tracking-wider block mb-1">
                Centipawn Loss Metric
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-dmsans text-3xl font-bold text-[#22221F]">
                  {Math.round((analysisResult.whiteAcpl + analysisResult.blackAcpl) / 2)}
                </span>
                <span className="text-xs text-[#B69A65] font-sans font-semibold">
                  Avg ACPL
                </span>
              </div>
              <span className="text-[11px] text-[#85837B] font-sans block mt-2 pt-2 border-t border-[#E9E6DE]">
                Formula: 103.16 × e^(-0.0435 × ACPL)
              </span>
            </div>
          </div>
        )}

        {/* 3-COLUMN INTERACTIVE BOARD & MOVE SCRUBBER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Live Evaluation Gauge */}
          <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-center h-[520px] bg-white rounded-2xl border border-[#E9E6DE] p-3 shadow-luxury-subtle">
            <span className="text-[10px] font-sans font-semibold text-[#85837B] uppercase tracking-wider mb-2">
              Score
            </span>
            <div className="flex-1 w-full flex items-center justify-center">
              <EvalBar score={currentMove?.evalAfter ?? 0} />
            </div>
            <span className="text-[9px] text-[#85837B] font-sans mt-2">
              Centipawns
            </span>
          </div>

          {/* Center Column: The Chessboard */}
          <div className="lg:col-span-7 flex flex-col items-center gap-4">
            <div className="w-full flex justify-center py-1">
              <ChessBoard
                fen={currentFen}
                turn={currentMove ? (currentMove.color === "w" ? "b" : "w") : "w"}
                selectedSquare={currentMove?.to || null}
                legalMoves={[]}
                lastMove={currentMove ? { from: currentMove.from, to: currentMove.to } : null}
                inCheckSquare={null}
                onSquareClick={() => {}}
                onPieceDrop={() => {}}
                interactive={false}
              />
            </div>

            {/* Move Navigator Toolbar */}
            <div className="w-full max-w-[620px] flex items-center justify-between px-5 py-3 bg-white rounded-xl border border-[#E9E6DE] shadow-luxury-subtle">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    sounds.playUiClick();
                    setSelectedMoveIndex(-1);
                  }}
                  disabled={selectedMoveIndex === -1}
                  className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] disabled:opacity-30 transition-colors"
                  title="First position"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    sounds.playUiClick();
                    setSelectedMoveIndex(Math.max(-1, selectedMoveIndex - 1));
                  }}
                  disabled={selectedMoveIndex === -1}
                  className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] disabled:opacity-30 transition-colors"
                  title="Previous move"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center">
                <span className="text-xs font-sans font-medium text-[#22221F]">
                  {selectedMoveIndex === -1
                    ? "Initial Position"
                    : `Move ${selectedMoveIndex + 1} of ${analysisResult?.moves.length || 0}`}
                </span>
                {currentMove && (
                  <span className="text-[11px] text-[#85837B] font-dmsans block">
                    {currentMove.color === "w" ? "White" : "Black"} played{" "}
                    <strong>{currentMove.san}</strong> (Eval: {(currentMove.evalAfter / 100).toFixed(2)})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    sounds.playUiClick();
                    if (analysisResult) {
                      setSelectedMoveIndex(
                        Math.min(analysisResult.moves.length - 1, selectedMoveIndex + 1)
                      );
                    }
                  }}
                  disabled={
                    !analysisResult || selectedMoveIndex >= analysisResult.moves.length - 1
                  }
                  className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] disabled:opacity-30 transition-colors"
                  title="Next move"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    sounds.playUiClick();
                    if (analysisResult) {
                      setSelectedMoveIndex(analysisResult.moves.length - 1);
                    }
                  }}
                  disabled={
                    !analysisResult || selectedMoveIndex >= analysisResult.moves.length - 1
                  }
                  className="p-1.5 rounded-lg text-[#85837B] hover:text-[#22221F] disabled:opacity-30 transition-colors"
                  title="Final move"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Move Analysis Inspector & Moves List */}
          <div className="lg:col-span-4 space-y-4">
            {/* Active Move Detail Card */}
            {currentMove ? (
              <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 shadow-luxury-subtle space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-sm font-semibold text-[#22221F]">
                    Turn {currentMove.turn} ({currentMove.color === "w" ? "White" : "Black"})
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-sans font-semibold uppercase tracking-wider border ${getBadgeStyle(
                      currentMove.classification
                    )}`}
                  >
                    {currentMove.classification}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#E9E6DE] text-xs font-sans">
                  <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE]">
                    <span className="text-[10px] text-[#85837B] uppercase block">Played</span>
                    <span className="font-serif font-bold text-sm text-[#22221F]">
                      {currentMove.san}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F8F7F3] border border-[#E9E6DE]">
                    <span className="text-[10px] text-[#85837B] uppercase block">Engine Best</span>
                    <span className="font-serif font-bold text-sm text-[#B69A65]">
                      {currentMove.bestMoveSan || currentMove.bestMoveUci}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#85837B] font-sans leading-relaxed pt-1">
                  {currentMove.explanation}
                </p>

                <div className="flex items-center justify-between text-[11px] font-dmsans text-[#85837B] pt-2 border-t border-[#E9E6DE]">
                  <span>Centipawn Loss: {currentMove.centipawnLoss} cp</span>
                  <span>Eval: {(currentMove.evalAfter / 100).toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#E9E6DE] rounded-2xl p-5 shadow-luxury-subtle text-center text-xs text-[#85837B] font-sans">
                Select any move to view Stockfish evaluation and recommendations.
              </div>
            )}

            {/* Scrollable Notation List with Badges */}
            <div className="bg-white border border-[#E9E6DE] rounded-2xl p-4 shadow-luxury-subtle max-h-80 overflow-y-auto space-y-1">
              <span className="text-[10px] font-sans font-semibold text-[#85837B] uppercase tracking-wider block mb-2 px-1">
                Move Sequence
              </span>

              {analysisResult?.moves.map((m, idx) => {
                const isSelected = selectedMoveIndex === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      sounds.playUiClick();
                      setSelectedMoveIndex(idx);
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-xl cursor-pointer text-xs transition-all ${
                      isSelected
                        ? "bg-[#22221F] text-white"
                        : "hover:bg-[#F8F7F3] text-[#22221F]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-dmsans text-[11px] text-[#85837B] w-6">
                        {m.color === "w" ? `${m.turn}.` : ""}
                      </span>
                      <span className="font-serif font-medium">{m.san}</span>
                    </div>

                    <span
                      className={`text-[9px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                        isSelected ? "bg-white/20 text-white" : getBadgeStyle(m.classification)
                      }`}
                    >
                      {m.classification}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center p-8">
          <div className="text-center space-y-2">
            <span className="font-serif text-lg font-medium text-[#22221F]">
              Loading Stockfish Analysis...
            </span>
          </div>
        </div>
      }
    >
      <AnalysisContent />
    </Suspense>
  );
}
