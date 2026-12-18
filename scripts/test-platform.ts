import { Chess } from "chess.js";
import { STOCKFISH_LEVELS, StockfishDifficulty } from "../src/lib/stockfish/types";
import { computeAccuracyFromAcpl } from "../src/lib/analysis/game-analyzer";
import { askChessCoach } from "../src/lib/coach/coach-service";
import { saveGame, getUserGames, deleteGame, getPlayerStatistics } from "../src/lib/supabase/games-service";

async function runAllTests() {
  console.log("==================================================");
  console.log("CHECKMATE — AUTOMATED TEST SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} ${detail ? `(${detail})` : ""}`);
      failed++;
    }
  }

  // 1. CHESS RULES TESTS
  console.log("\n--- 1. CHESS ENGINE RULES ---");
  const game = new Chess();

  // Standard legal move
  assert(game.move("e4") !== null, "Standard Pawn move (e4)");
  assert(game.move("e5") !== null, "Standard Black response (e5)");

  // Knight development
  assert(game.move("Nf3") !== null, "Knight move (Nf3)");
  assert(game.move("Nc6") !== null, "Black Knight (Nc6)");

  // Bishop development & Castling preparation
  game.move("Bc4");
  game.move("Bc5");
  const castlingMove = game.move("O-O");
  assert(castlingMove !== null && castlingMove.san === "O-O", "Kingside Castling (O-O)");

  // En Passant test
  const epGame = new Chess("rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3");
  const epMove = epGame.move("exf6");
  assert(epMove !== null && epMove.captured === "p", "En Passant capture execution");

  // Pawn Promotion test
  const promGame = new Chess("8/4P3/8/8/8/8/8/4K2k w - - 0 1");
  const promMove = promGame.move({ from: "e7", to: "e8", promotion: "q" });
  assert(promMove !== null && promMove.piece === "p" && promMove.promotion === "q", "Pawn Promotion to Queen");

  // Check & Checkmate test (Scholar's Mate)
  const mateGame = new Chess();
  mateGame.move("e4");
  mateGame.move("e5");
  mateGame.move("Qh5");
  mateGame.move("Nc6");
  mateGame.move("Bc4");
  mateGame.move("Nf6");
  mateGame.move("Qxf7#");
  assert(mateGame.inCheck(), "Check detection");
  assert(mateGame.isCheckmate(), "Checkmate detection");
  assert(mateGame.isGameOver(), "Game Over status on Checkmate");

  // Stalemate test
  const staleGame = new Chess("k7/8/1Q6/8/8/8/8/4K3 b - - 0 1");
  assert(staleGame.isStalemate(), "Stalemate detection");

  // Undo test
  const undoGame = new Chess();
  undoGame.move("e4");
  undoGame.move("e5");
  assert(undoGame.history().length === 2, "History tracks moves");
  undoGame.undo();
  assert(undoGame.history().length === 1 && undoGame.turn() === "b", "Undo reverts move correctly");

  // 2. STOCKFISH ENGINE CONFIGURATION TESTS
  console.log("\n--- 2. STOCKFISH AI DIFFICULTY CALIBRATION ---");
  const levels = Object.keys(STOCKFISH_LEVELS) as StockfishDifficulty[];
  assert(levels.length === 6, "All 6 requested Stockfish difficulty levels defined");

  const beginner = STOCKFISH_LEVELS["beginner"];
  assert(beginner.skillLevel === 0 && beginner.depth === 2, "Beginner level calibrated correctly");

  const maximum = STOCKFISH_LEVELS["maximum"];
  assert(
    maximum.skillLevel === 20 && maximum.depth >= 20,
    "Maximum Strength level calibrated to unconstrained Stockfish parameters"
  );

  // 3. GAME ANALYSIS TESTS
  console.log("\n--- 3. PROFESSIONAL GAME ANALYSIS CALCULATOR ---");
  // Test ACPL to accuracy conversion
  const highAccuracy = computeAccuracyFromAcpl(15);
  const lowAccuracy = computeAccuracyFromAcpl(120);
  assert(highAccuracy > 90, "High accuracy (>90%) for low ACPL (15 cp)");
  assert(lowAccuracy < 70, "Low accuracy (<70%) for high ACPL (120 cp)");

  // 4. BACKEND & GAMES SERVICE TESTS
  console.log("\n--- 4. SUPABASE & LOCAL DATA SERVICES ---");
  const testGame = await saveGame({
    user_id: "test-user-id",
    opponent_type: "stockfish",
    opponent_name: "Stockfish (Club)",
    difficulty: "intermediate",
    player_color: "w",
    result: "win",
    time_control: "10m",
    pgn: "1. e4 e5 2. Nf3 Nc6",
    final_fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
    duration_seconds: 140,
  });

  assert(Boolean(testGame && testGame.id), "Game record saved successfully with ID");

  const loadedGames = await getUserGames("test-user-id");
  assert(loadedGames.length > 0, "Saved games retrieved successfully");

  const stats = await getPlayerStatistics("test-user-id");
  assert(stats.total_games > 0, "Player statistics aggregated properly");

  const deleted = await deleteGame(testGame.id);
  assert(deleted === true, "Game deletion executed cleanly");

  // 5. AI CHESS COACH TESTS
  console.log("\n--- 5. AI CHESS COACH SERVICE ---");
  const coachRes = await askChessCoach({
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
    movePlayed: "e4",
    engineEval: 35,
    engineBestMove: "c7c5",
    userQuestion: "Why is 1. e4 considered a classical opening move?",
  });

  assert(Boolean(coachRes && coachRes.answer), "AI Coach provides structured response");
  assert(coachRes.isLegalMove === true, "Suggested moves verified legal");
  assert(Boolean(coachRes.providerUsed), "Provider attribution tracked");

  // 6. UNIFIED CHESS AI ENGINE & PERSONAS
  console.log("\n--- 6. UNIFIED CHESS AI ENGINE (DATASETS A, B, C, D) ---");
  const { ENGINE_MODES } = await import("../src/components/chess/GameControls");
  assert(Boolean(ENGINE_MODES.ai_balanced), "Dataset C & D Balanced Master Engine defined");
  assert(Boolean(ENGINE_MODES.ai_morphy), "Dataset A Paul Morphy Attacking Persona defined");
  assert(Boolean(ENGINE_MODES.ai_fischer), "Dataset A Bobby Fischer Dynamic Persona defined");
  assert(Boolean(ENGINE_MODES.ai_capablanca), "Dataset A José R. Capablanca Positional Persona defined");
  assert(Boolean(ENGINE_MODES.stockfish), "Stockfish WASM Mode preserved");
  assert(Boolean(ENGINE_MODES.local), "Two Player Local Mode defined");

  console.log("\n==================================================");
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("==================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests().catch((e) => {
  console.error("Test execution error", e);
  process.exit(1);
});
