import { Chess, Square } from "chess.js";
import { StockfishService } from "@/lib/stockfish";

export type MoveClassification =
  | "brilliant"
  | "best"
  | "excellent"
  | "good"
  | "inaccuracy"
  | "mistake"
  | "blunder"
  | "book";

export interface AnalyzedMove {
  ply: number;
  turn: number;
  color: "w" | "b";
  san: string;
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  evalBefore: number; // centipawns from White's perspective
  evalAfter: number; // centipawns from White's perspective
  bestMoveUci: string;
  bestMoveSan: string;
  centipawnLoss: number;
  classification: MoveClassification;
  explanation: string;
}

export interface GameAnalysisResult {
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteAcpl: number;
  blackAcpl: number;
  whiteBlunders: number;
  whiteMistakes: number;
  whiteInaccuracies: number;
  blackBlunders: number;
  blackMistakes: number;
  blackInaccuracies: number;
  moves: AnalyzedMove[];
  evalGraph: { ply: number; score: number }[];
}

// Convert UCI (e.g. "e2e4", "g8f6", "e7e8q") to SAN using chess.js
function uciToSan(fen: string, uci: string): string {
  if (!uci || uci.length < 4) return "";
  try {
    const temp = new Chess(fen);
    const from = uci.slice(0, 2) as Square;
    const to = uci.slice(2, 4) as Square;
    const promotion = uci.length > 4 ? uci[4] : undefined;
    const m = temp.move({ from, to, promotion });
    return m ? m.san : uci;
  } catch {
    return uci;
  }
}

// Transparent accuracy percentage based on standard Lichess/Chess.com CAPS model
export function computeAccuracyFromAcpl(acpl: number): number {
  if (acpl <= 0) return 99.8;
  const raw = 103.1668 * Math.exp(-0.004354 * acpl) - 3.1668;
  return Math.max(12, Math.min(99.8, parseFloat(raw.toFixed(1))));
}

export async function analyzeFullGame(
  pgn: string,
  onProgress?: (progressPct: number, currentPly: number, totalPly: number) => void
): Promise<GameAnalysisResult> {
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    // If PGN load fails, return minimal empty analysis
  }

  const movesHistory = chess.history({ verbose: true });
  const totalPly = movesHistory.length;

  if (totalPly === 0) {
    return {
      whiteAccuracy: 100,
      blackAccuracy: 100,
      whiteAcpl: 0,
      blackAcpl: 0,
      whiteBlunders: 0,
      whiteMistakes: 0,
      whiteInaccuracies: 0,
      blackBlunders: 0,
      blackMistakes: 0,
      blackInaccuracies: 0,
      moves: [],
      evalGraph: [],
    };
  }

  // Create isolated Stockfish worker for analysis
  const engine = new StockfishService();
  await engine.init();

  const analyzedMoves: AnalyzedMove[] = [];
  const evalGraph: { ply: number; score: number }[] = [];

  const replay = new Chess();
  let prevEval = 20; // Initial opening position is slightly +0.20 for White

  let whiteCplTotal = 0;
  let whiteMoveCount = 0;
  let blackCplTotal = 0;
  let blackMoveCount = 0;

  let whiteBlunders = 0;
  let whiteMistakes = 0;
  let whiteInaccuracies = 0;
  let blackBlunders = 0;
  let blackMistakes = 0;
  let blackInaccuracies = 0;

  for (let i = 0; i < totalPly; i++) {
    const move = movesHistory[i];
    const fenBefore = replay.fen();
    const isWhite = move.color === "w";

    // Engine evaluates position before move to identify best available move
    const beforeResult = await engine.analyzePosition(fenBefore, 10, 300);
    const bestMoveUci = beforeResult.bestMove;
    const bestMoveSan = uciToSan(fenBefore, bestMoveUci);

    // Apply the played move
    replay.move(move);
    const fenAfter = replay.fen();

    // Engine evaluates resulting position
    const afterResult = await engine.analyzePosition(fenAfter, 10, 300);
    const currentEval = afterResult.scoreCp ?? 0;

    // Centipawn loss from moving player's perspective
    let cpl = isWhite ? prevEval - currentEval : currentEval - prevEval;
    cpl = Math.max(0, Math.min(1000, cpl));

    // Move classification
    let classification: MoveClassification = "good";
    let explanation = "Solid move maintaining the position.";

    if (move.san === bestMoveSan || cpl <= 10) {
      classification = "best";
      explanation = "Engine's highest recommendation for this position.";
    } else if (cpl <= 25) {
      classification = "excellent";
      explanation = "A very strong move that maintains the initiative.";
    } else if (cpl <= 50) {
      classification = "good";
      explanation = "A sound move keeping the balance.";
    } else if (cpl <= 110) {
      classification = "inaccuracy";
      explanation = `Slight inaccuracy. Better was ${bestMoveSan}.`;
      if (isWhite) whiteInaccuracies++;
      else blackInaccuracies++;
    } else if (cpl <= 220) {
      classification = "mistake";
      explanation = `A noticeable mistake that cedes ground. ${bestMoveSan} was superior.`;
      if (isWhite) whiteMistakes++;
      else blackMistakes++;
    } else {
      classification = "blunder";
      explanation = `A serious tactical blunder that overlooks ${bestMoveSan}.`;
      if (isWhite) whiteBlunders++;
      else blackBlunders++;
    }

    if (isWhite) {
      whiteCplTotal += cpl;
      whiteMoveCount++;
    } else {
      blackCplTotal += cpl;
      blackMoveCount++;
    }

    analyzedMoves.push({
      ply: i + 1,
      turn: Math.floor(i / 2) + 1,
      color: move.color,
      san: move.san,
      from: move.from,
      to: move.to,
      fenBefore,
      fenAfter,
      evalBefore: prevEval,
      evalAfter: currentEval,
      bestMoveUci,
      bestMoveSan,
      centipawnLoss: cpl,
      classification,
      explanation,
    });

    evalGraph.push({ ply: i + 1, score: currentEval });
    prevEval = currentEval;

    if (onProgress) {
      const pct = Math.round(((i + 1) / totalPly) * 100);
      onProgress(pct, i + 1, totalPly);
    }
  }

  engine.terminate();

  const whiteAcpl = whiteMoveCount > 0 ? Math.round(whiteCplTotal / whiteMoveCount) : 0;
  const blackAcpl = blackMoveCount > 0 ? Math.round(blackCplTotal / blackMoveCount) : 0;

  return {
    whiteAccuracy: computeAccuracyFromAcpl(whiteAcpl),
    blackAccuracy: computeAccuracyFromAcpl(blackAcpl),
    whiteAcpl,
    blackAcpl,
    whiteBlunders,
    whiteMistakes,
    whiteInaccuracies,
    blackBlunders,
    blackMistakes,
    blackInaccuracies,
    moves: analyzedMoves,
    evalGraph,
  };
}
