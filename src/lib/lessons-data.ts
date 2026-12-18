export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  category: "Strategy" | "Tactics" | "Endgame" | "Mastery";
  readTime: string;
  level: "Beginner" | "Intermediate" | "Master";
  fen: string;
  solutionMove?: string;
  concept: string;
  explanation: string;
  keyTakeaway: string;
}

export const CHESS_LESSONS: Lesson[] = [
  {
    id: "principle-of-two-weaknesses",
    title: "The Principle of Two Weaknesses",
    subtitle: "How grandmasters stretch and break the defender's fortress",
    category: "Strategy",
    readTime: "4 min",
    level: "Intermediate",
    fen: "8/5pk1/4p1p1/1R2P2p/4bP1P/2r3P1/5K2/8 w - - 0 1",
    concept:
      "A single weakness can almost always be defended. Victory occurs when the attacker creates a second, distant weakness, over-stretching the defender's limited forces.",
    explanation:
      "In classical play, if your opponent fortifies against an attack on one wing, do not bash your head against their reinforced gate. Instead, open a second front on the opposite flank. Their pieces cannot be in two places at once.",
    keyTakeaway: "One weakness holds; two weaknesses collapse.",
  },
  {
    id: "the-knight-outpost",
    title: "The Eternal Knight Outpost",
    subtitle: "Dominating the central squares with an unchallengeable steed",
    category: "Strategy",
    readTime: "5 min",
    level: "Intermediate",
    fen: "r4rk1/pp1b1ppp/1qn1p3/3pP3/3N1P2/3B4/PPP3PP/R2Q1RK1 w - - 0 1",
    concept:
      "An outpost is a square on the 4th, 5th, or 6th rank that cannot be attacked by enemy pawns and is securely anchored by one of your own.",
    explanation:
      "A knight placed on an anchored central outpost functions like an octopus. It controls key retreat squares, paralyses opponent pieces, and radiates tactical menace across all quadrants of the board.",
    keyTakeaway: "Anchor your knight on a hole in the opponent's pawn structure and protect it with a pawn.",
  },
  {
    id: "lucena-position",
    title: "The Lucena Position: The Bridge to Victory",
    subtitle: "The most important rook endgame technique in history",
    category: "Endgame",
    readTime: "6 min",
    level: "Master",
    fen: "1K1k4/1P1r4/8/8/8/8/4R3/8 w - - 0 1",
    concept:
      "First published by Luis Ramírez de Lucena in 1497, 'building a bridge' with the rook shields your king from perpetual checks and secures pawn promotion.",
    explanation:
      "White maneuvers the rook to the 4th rank (Re4!), steps the king out from in front of the pawn, and when the black rook begins checking from behind, shields the king on the 4th rank with Rd4.",
    keyTakeaway: "Rook to the 4th rank, step king out, intercept checks on rank 4.",
  },
  {
    id: "the-greek-gift",
    title: "The Greek Gift Sacrifice (Bxh7+)",
    subtitle: "A classic mythological demolition of the kingside castle",
    category: "Tactics",
    readTime: "5 min",
    level: "Intermediate",
    fen: "r1bq1rk1/ppp2ppp/2n1pn2/3p4/1bPP4/2NBPN2/PP3PPP/R1BQK2R w KQ - 0 1",
    concept:
      "Sacrificing the bishop on h7 tears open the enemy monarch's protective pawn shield, followed up by Ng5+ and Qh5 with deadly mating threats.",
    explanation:
      "Three conditions are required: control over g5 with knight and bishop, the ability for your queen to reach h5 or g4 swiftly, and absence of an enemy knight guarding the f6 square.",
    keyTakeaway: "Calculate the follow-up checks precisely before detonating on h7.",
  },
  {
    id: "zugzwang-and-triangulation",
    title: "Zugzwang and the Geometry of Triangulation",
    subtitle: "Compelling the opponent to destroy their own position",
    category: "Endgame",
    readTime: "4 min",
    level: "Master",
    fen: "8/8/4k3/4p3/4K3/8/8/8 w - - 0 1",
    concept:
      "In chess, you cannot pass your turn. Zugzwang describes a situation where every possible legal move worsens the player's position.",
    explanation:
      "By triangulating (moving in a small triangle of squares to burn a tempo while returning to the original formation), you pass the move to the defender, forcing them to cede key squares.",
    keyTakeaway: "When waiting is stronger than moving, maneuver to hand the turn to your rival.",
  },
];
