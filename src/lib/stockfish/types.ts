export type StockfishDifficulty =
  | "beginner"
  | "easy"
  | "medium"
  | "hard"
  | "expert"
  | "maximum";

export interface StockfishLevelConfig {
  id: StockfishDifficulty;
  name: string;
  title: string;
  skillLevel: number; // 0 to 20 (UCI Skill Level)
  depth: number;
  movetimeMs: number;
  description: string;
  estimatedElo: string;
}

export const STOCKFISH_LEVELS: Record<StockfishDifficulty, StockfishLevelConfig> = {
  beginner: {
    id: "beginner",
    name: "Beginner",
    title: "Apprentice",
    skillLevel: 0,
    depth: 2,
    movetimeMs: 250,
    description: "Introductory level with frequent tactical oversights.",
    estimatedElo: "~800",
  },
  easy: {
    id: "easy",
    name: "Easy",
    title: "Casual Club",
    skillLevel: 3,
    depth: 4,
    movetimeMs: 400,
    description: "Plays basic opening principles with occasional blunders.",
    estimatedElo: "~1100",
  },
  medium: {
    id: "medium",
    name: "Medium",
    title: "Club Player",
    skillLevel: 10,
    depth: 12,
    movetimeMs: 700,
    description: "Genuine Stockfish strength limiting around club level.",
    estimatedElo: "~1700",
  },
  hard: {
    id: "hard",
    name: "Hard",
    title: "Tournament Player",
    skillLevel: 16,
    depth: 16,
    movetimeMs: 1200,
    description: "Strong tactical calculation and limited selective weakening.",
    estimatedElo: "~2100",
  },
  expert: {
    id: "expert",
    name: "Expert",
    title: "National Master",
    skillLevel: 19,
    depth: 20,
    movetimeMs: 2000,
    description: "Deep positional planning and sharp combination awareness.",
    estimatedElo: "~2600",
  },
  maximum: {
    id: "maximum",
    name: "Maximum Strength",
    title: "Grandmaster Stockfish",
    skillLevel: 20,
    depth: 24,
    movetimeMs: 3000,
    description: "Unconstrained official Stockfish engine strength with full calculation depth.",
    estimatedElo: "3500+ (Full Strength)",
  },
};

export interface EngineEvaluation {
  depth: number;
  scoreCp: number | null; // centipawns from White's perspective
  mate: number | null; // moves to mate
  bestMove: string;
  ponderMove?: string;
  pv?: string[];
}
