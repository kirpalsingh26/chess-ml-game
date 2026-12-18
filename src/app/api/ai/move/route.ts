import { NextRequest, NextResponse } from "next/server";
import { Chess } from "chess.js";
import { getBestBotMove } from "@/lib/chess-engine";

const PYTHON_AI_URL = process.env.PYTHON_AI_URL || "http://127.0.0.1:8001";

export async function GET() {
  try {
    const res = await fetch(`${PYTHON_AI_URL}/api/ai/health`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json({ ...data, connected: true });
    }
  } catch {
    // Python microservice offline
  }

  return NextResponse.json({
    status: "fallback_ready",
    service: "CHECKMATE Local Fallback Engine",
    connected: false,
    personas: ["balanced", "morphy", "fischer", "capablanca"],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fen, moves, persona = "balanced", difficulty = "maximum", time_limit_ms = 800 } = body;

    if (!fen) {
      return NextResponse.json({ error: "Missing FEN parameter" }, { status: 400 });
    }

    // 1. Attempt forwarding to Python FastAPI Unified AI Engine
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), Math.min(5000, time_limit_ms + 1000));

      const response = await fetch(`${PYTHON_AI_URL}/api/ai/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fen,
          moves,
          persona,
          difficulty,
          time_limit_ms,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const aiData = await response.json();
        return NextResponse.json(aiData);
      }
    } catch {
      // Python service offline or timed out; proceed to fallback
    }

    // 2. Resilient In-Memory Fallback Guard using chess.js
    const chess = new Chess(fen);
    if (chess.isGameOver()) {
      return NextResponse.json({ error: "Game over", is_game_over: true }, { status: 400 });
    }

    const fallbackMoveObj = getBestBotMove(fen, "master");
    if (!fallbackMoveObj.move) {
      const legalMoves = chess.moves({ verbose: true });
      if (legalMoves.length === 0) {
        return NextResponse.json({ error: "No legal moves" }, { status: 400 });
      }
      const fallbackMove = legalMoves[0];
      return NextResponse.json({
        move: `${fallbackMove.from}${fallbackMove.to}${fallbackMove.promotion || ""}`,
        from: fallbackMove.from,
        to: fallbackMove.to,
        promotion: fallbackMove.promotion || null,
        san: fallbackMove.san,
        is_book_move: false,
        opening: null,
        persona: persona,
        eval_cp: 0.0,
        win_probabilities: { white: 0.5, draw: 0.0, black: 0.5 },
        phase: "middlegame",
        depth: 1,
        nodes: 1,
        time_ms: 10,
        fallback: true,
      });
    }

    const m = fallbackMoveObj.move;
    const uci = `${m.from}${m.to}${m.promotion || ""}`;
    const moveRes = chess.move({ from: m.from, to: m.to, promotion: m.promotion || "q" });

    return NextResponse.json({
      move: uci,
      from: m.from,
      to: m.to,
      promotion: m.promotion || null,
      san: moveRes?.san || uci,
      is_book_move: false,
      opening: null,
      persona: persona,
      eval_cp: fallbackMoveObj.score,
      win_probabilities: { white: 0.5, draw: 0.0, black: 0.5 },
      phase: "middlegame",
      depth: 3,
      nodes: 100,
      time_ms: 25,
      fallback: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
