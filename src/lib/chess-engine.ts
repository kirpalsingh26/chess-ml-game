import { Chess, Square, Move } from "chess.js";

export type BotDifficulty = "casual" | "club" | "master" | "grandmaster";

export interface BotConfig {
  name: string;
  title: string;
  rating: number;
  depth: number;
  description: string;
  avatar: string;
}

export const BOT_LEVELS: Record<BotDifficulty, BotConfig> = {
  casual: {
    name: "Alistair",
    title: "Club Apprentice",
    rating: 1200,
    depth: 1,
    description: "Plays intuitively with occasional tactical oversight.",
    avatar: "AL",
  },
  club: {
    name: "Genevieve",
    title: "Candidate Master",
    rating: 1600,
    depth: 2,
    description: "Solid positional fundamentals and sound opening repertoire.",
    avatar: "GM",
  },
  master: {
    name: "Arthur Pendelton",
    title: "International Master",
    rating: 2000,
    depth: 3,
    description: "Sharp calculation, acute tactical vision, and disciplined endgames.",
    avatar: "AP",
  },
  grandmaster: {
    name: "Deep Sovereign",
    title: "Grandmaster AI",
    rating: 2400,
    depth: 4,
    description: "Flawless piece coordination and deep prophylactic evaluation.",
    avatar: "DS",
  },
};

// Simplified PeSTO-style piece-square tables for luxury heuristic evaluation
const PAWN_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
   5,  5, 10, 25, 25, 10,  5,  5,
   0,  0,  0, 20, 20,  0,  0,  0,
   5, -5,-10,  0,  0,-10, -5,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
];

const KNIGHT_TABLE = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50,
];

const BISHOP_TABLE = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20,
];

const ROOK_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  5, 10, 10, 10, 10, 10, 10,  5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
  0,  0,  0,  5,  5,  0,  0,  0
];

const QUEEN_TABLE = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
   -5,  0,  5,  5,  5,  5,  0, -5,
    0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

const KING_TABLE = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
   20, 20,  0,  0,  0,  0, 20, 20,
   20, 30, 10,  0,  0, 10, 30, 20
];

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Evaluate the board statically from White's perspective
export function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === "w" ? -100000 : 100000;
  }
  if (game.isDraw() || game.isStalemate() || game.isThreefoldRepetition()) {
    return 0;
  }

  let totalScore = 0;
  const board = game.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const baseVal = PIECE_VALUES[piece.type] || 0;
      let positionalVal = 0;
      const index = r * 8 + c;
      const flippedIndex = (7 - r) * 8 + c;

      switch (piece.type) {
        case "p":
          positionalVal = piece.color === "w" ? PAWN_TABLE[index] : PAWN_TABLE[flippedIndex];
          break;
        case "n":
          positionalVal = piece.color === "w" ? KNIGHT_TABLE[index] : KNIGHT_TABLE[flippedIndex];
          break;
        case "b":
          positionalVal = piece.color === "w" ? BISHOP_TABLE[index] : BISHOP_TABLE[flippedIndex];
          break;
        case "r":
          positionalVal = piece.color === "w" ? ROOK_TABLE[index] : ROOK_TABLE[flippedIndex];
          break;
        case "q":
          positionalVal = piece.color === "w" ? QUEEN_TABLE[index] : QUEEN_TABLE[flippedIndex];
          break;
        case "k":
          positionalVal = piece.color === "w" ? KING_TABLE[index] : KING_TABLE[flippedIndex];
          break;
      }

      const score = baseVal + positionalVal;
      if (piece.color === "w") {
        totalScore += score;
      } else {
        totalScore -= score;
      }
    }
  }

  return totalScore;
}

// Minimax with Alpha-Beta pruning
function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): { score: number; bestMove: Move | null } {
  if (depth === 0 || game.isGameOver()) {
    return { score: evaluateBoard(game), bestMove: null };
  }

  const moves = game.moves({ verbose: true });
  // Move ordering: order captures first for higher pruning efficiency
  moves.sort((a, b) => {
    const scoreA = a.captured ? PIECE_VALUES[a.captured] * 10 - PIECE_VALUES[a.piece] : 0;
    const scoreB = b.captured ? PIECE_VALUES[b.captured] * 10 - PIECE_VALUES[b.piece] : 0;
    return scoreB - scoreA;
  });

  let bestMove: Move | null = moves[0] || null;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evalResult = minimax(game, depth - 1, alpha, beta, false);
      game.undo();

      if (evalResult.score > maxEval) {
        maxEval = evalResult.score;
        bestMove = move;
      }
      alpha = Math.max(alpha, evalResult.score);
      if (beta <= alpha) break;
    }
    return { score: maxEval, bestMove };
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evalResult = minimax(game, depth - 1, alpha, beta, true);
      game.undo();

      if (evalResult.score < minEval) {
        minEval = evalResult.score;
        bestMove = move;
      }
      beta = Math.min(beta, evalResult.score);
      if (beta <= alpha) break;
    }
    return { score: minEval, bestMove };
  }
}

// Find best move for given bot difficulty
export function getBestBotMove(
  fen: string,
  difficulty: BotDifficulty = "club"
): { move: Move | null; score: number } {
  const game = new Chess(fen);
  if (game.isGameOver()) return { move: null, score: 0 };

  const config = BOT_LEVELS[difficulty];
  const isWhite = game.turn() === "w";
  const legalMoves = game.moves({ verbose: true });

  if (legalMoves.length === 0) return { move: null, score: 0 };

  // Casual mode: occasionally make a harmless random move
  if (difficulty === "casual" && Math.random() < 0.35) {
    const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)];
    return { move: randomMove, score: evaluateBoard(game) };
  }

  // Alpha-beta search
  const { score, bestMove } = minimax(
    game,
    config.depth,
    -Infinity,
    Infinity,
    isWhite
  );

  return { move: bestMove || legalMoves[0], score };
}

// Calculate material difference and captured pieces
export function getMaterialDifference(fen: string): {
  whiteCaptured: string[];
  blackCaptured: string[];
  difference: number; // positive = White leads, negative = Black leads
} {
  const initialPieces: Record<string, number> = {
    p: 8,
    n: 2,
    b: 2,
    r: 2,
    q: 1,
  };

  const currentPieces: Record<string, number> = {
    P: 0, N: 0, B: 0, R: 0, Q: 0,
    p: 0, n: 0, b: 0, r: 0, q: 0,
  };

  const boardPart = fen.split(" ")[0];
  for (const char of boardPart) {
    if (currentPieces[char] !== undefined) {
      currentPieces[char]++;
    }
  }

  const whiteCaptured: string[] = [];
  const blackCaptured: string[] = [];

  let whitePoints = 0;
  let blackPoints = 0;

  (["p", "n", "b", "r", "q"] as const).forEach((type) => {
    const whiteRem = currentPieces[type.toUpperCase()] || 0;
    const blackRem = currentPieces[type] || 0;
    const initial = initialPieces[type];

    // Black pieces that White captured
    const capturedByWhite = initial - blackRem;
    for (let i = 0; i < capturedByWhite; i++) {
      whiteCaptured.push(type);
    }

    // White pieces that Black captured
    const capturedByBlack = initial - whiteRem;
    for (let i = 0; i < capturedByBlack; i++) {
      blackCaptured.push(type);
    }

    const val = PIECE_VALUES[type] / 100;
    whitePoints += whiteRem * val;
    blackPoints += blackRem * val;
  });

  return {
    whiteCaptured,
    blackCaptured,
    difference: Math.round(whitePoints - blackPoints),
  };
}
