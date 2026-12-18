export interface Opening {
  id: string;
  name: string;
  eco: string;
  moves: string;
  fen: string;
  category: "Open Games" | "Semi-Open" | "Closed Games" | "Flank Openings";
  whiteWinRate: number;
  drawRate: number;
  blackWinRate: number;
  description: string;
  strategicThemes: string[];
  keyManeuver: string;
}

export const CHESS_OPENINGS: Opening[] = [
  {
    id: "ruy-lopez",
    name: "Ruy Lopez (Spanish Opening)",
    eco: "C60",
    moves: "1. e4 e5 2. Nf3 Nc6 3. Bb5",
    fen: "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
    category: "Open Games",
    whiteWinRate: 39,
    drawRate: 36,
    blackWinRate: 25,
    description:
      "One of the oldest and most aristocratic openings in chess, named after the 16th-century Spanish bishop Ruy López de Segura. White puts immediate pressure on the knight defending e5.",
    strategicThemes: [
      "Long-term central tension",
      "Bishop maneuver to c2 via a4 and b3",
      "Kingside territorial expansion with c3 and d4",
    ],
    keyManeuver: "Preserving the light-squared Spanish bishop as the key attacking piece.",
  },
  {
    id: "sicilian-najdorf",
    name: "Sicilian Defense (Najdorf Variation)",
    eco: "B90",
    moves: "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6",
    fen: "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
    category: "Semi-Open",
    whiteWinRate: 37,
    drawRate: 31,
    blackWinRate: 32,
    description:
      "The choice of world champions Garry Kasparov and Bobby Fischer. Black plays 5...a6, guarding b5 and preparing queenside counterplay with ...b5.",
    strategicThemes: [
      "Asymmetrical fighting pawn structures",
      "Queenside minority attack on the open c-file",
      "Dynamic central counter-strike with ...d5 or ...e5",
    ],
    keyManeuver: "Preparing expansion on the queenside while keeping the king flexible.",
  },
  {
    id: "queens-gambit-declined",
    name: "Queen's Gambit Declined",
    eco: "D30",
    moves: "1. d4 d5 2. c4 e6 3. Nc3 Nf6",
    fen: "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4",
    category: "Closed Games",
    whiteWinRate: 38,
    drawRate: 40,
    blackWinRate: 22,
    description:
      "The pinnacle of classical elegance. White offers the c4 pawn to seize control of the center; Black solidly reinforces d5 with ...e6, leading to strategic positional maneuvers.",
    strategicThemes: [
      "Carlsbad pawn structure with minority attack",
      "Controlling the e4 square and thematic breakthroughs",
      "Resolving Black's problem light-squared bishop",
    ],
    keyManeuver: "White's minority attack on the queenside using b4-b5 to create weaknesses.",
  },
  {
    id: "italian-game",
    name: "Giuoco Piano (Italian Game)",
    eco: "C50",
    moves: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    category: "Open Games",
    whiteWinRate: 36,
    drawRate: 38,
    blackWinRate: 26,
    description:
      "Originating in the Renaissance, the Italian Game focuses on harmonious development and direct targeting of Black's vulnerable f7 square with quiet, poisonous harmony.",
    strategicThemes: [
      "Thematic c3 and d3 slow buildup (Giuoco Pianissimo)",
      "Knight routing to g3 via d2 and f1",
      "Controlling the critical d4 outposts",
    ],
    keyManeuver: "Routing the queen's knight through d2-f1-g3 to prepare a kingside assault.",
  },
  {
    id: "kings-indian-defense",
    name: "King's Indian Defense",
    eco: "E60",
    moves: "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6",
    fen: "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR w KQkq - 1 5",
    category: "Closed Games",
    whiteWinRate: 40,
    drawRate: 32,
    blackWinRate: 28,
    description:
      "A fierce hypermodern counter-attacking weapon. Black cedes the classical pawn center to White, only to launch a devastating pawn storm on White's castled king.",
    strategicThemes: [
      "Locked center after d4-d5",
      "Furious kingside pawn advance with ...f5 and ...g5",
      "Race between White's queenside break and Black's mating attack",
    ],
    keyManeuver: "Executing the thematic f7-f5 pawn break to ignite kingside fireworks.",
  },
  {
    id: "french-defense",
    name: "French Defense (Winawer)",
    eco: "C18",
    moves: "1. e4 e6 2. d4 d5 3. Nc3 Bb4",
    fen: "rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 2 4",
    category: "Semi-Open",
    whiteWinRate: 38,
    drawRate: 34,
    blackWinRate: 28,
    description:
      "A resolute fortress of counterplay. Black challenges White's e4 pawn directly, generating impenetrable pawn chains and sharp tactical play on the wings.",
    strategicThemes: [
      "Pawn chains (White e5/d4 vs Black d5/e6)",
      "Attacking the base of White's chain with ...c5",
      "Complex doubled pawns on the c-file",
    ],
    keyManeuver: "Pinning the c3 knight and dismantling White's central foundation.",
  },
  {
    id: "caro-kann",
    name: "Caro-Kann Defense",
    eco: "B12",
    moves: "1. e4 c6 2. d4 d5",
    fen: "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
    category: "Semi-Open",
    whiteWinRate: 35,
    drawRate: 42,
    blackWinRate: 23,
    description:
      "Renowned for its granite-solid pawn structure and absence of early weaknesses. Unlike the French, Black's light-squared bishop is not blocked inside the pawn chain.",
    strategicThemes: [
      "Exceptional endgame pawn structure",
      "Active placement of the c8 bishop to f5 or g4",
      "Targeting d4 pawn with ...c5 or ...Qb6",
    ],
    keyManeuver: "Developing the light-squared bishop cleanly before shutting the door with ...e6.",
  },
  {
    id: "english-opening",
    name: "English Opening",
    eco: "A10",
    moves: "1. c4 e5 2. Nc3 Nf6 3. g3",
    fen: "rnbqkb1r/pppp1ppp/5n2/4p3/2P5/2N3P1/PP1PPP1P/R1BQKBNR b KQkq - 0 3",
    category: "Flank Openings",
    whiteWinRate: 37,
    drawRate: 39,
    blackWinRate: 24,
    description:
      "A flexible, hypermodern flank opening. White fights for the d5 square from the side, delaying committing central pawns to maintain subtle transpositional pressure.",
    strategicThemes: [
      "Fianchetto of the light-squared bishop on g2",
      "Control over the d5 outpost",
      "Queenside space expansion with a3, Rb1, and b4",
    ],
    keyManeuver: "Dominating the long diagonal with the g2 bishop while applying queenside squeeze.",
  },
];
