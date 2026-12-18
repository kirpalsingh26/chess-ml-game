"""
ai_engine/server.py — FastAPI Inference Microservice for CHECKMATE

Provides high-performance local REST endpoints for the Unified AI Chess Engine.
"""

from typing import List, Optional, Dict, Any
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import time
from collections import defaultdict
from starlette.requests import Request
from starlette.responses import JSONResponse

from ai_engine.engine import UnifiedChessEngine
from ai_engine.evaluator import EnsembleEvaluator, DatasetCEvaluator
import chess

@asynccontextmanager
async def lifespan(_: FastAPI):
    # The singleton loads the opening book, persona models, and FastAI learner once.
    yield


app = FastAPI(
    title="CHECKMATE Unified AI Engine",
    description="Unified backend inference engine combining Datasets A, B, C, & D.",
    version="1.0.0",
    lifespan=lifespan,
)

# Enable CORS for local Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

RATE_LIMIT = 60
RATE_WINDOW_SECONDS = 60
rate_buckets: Dict[str, tuple] = {}


@app.middleware("http")
async def public_api_limits(request: Request, call_next):
    if request.url.path.startswith("/api/"):
        if request.headers.get("content-length"):
            try:
                if int(request.headers["content-length"]) > 32_768:
                    return JSONResponse(status_code=413, content={"detail": "Request body too large"})
            except ValueError:
                pass

        client = request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown").split(",")[0].strip()
        now = time.time()
        window_start, count = rate_buckets.get(client, (now, 0))
        if now - window_start >= RATE_WINDOW_SECONDS:
            window_start, count = now, 0
        count += 1
        rate_buckets[client] = (window_start, count)
        if count > RATE_LIMIT:
            return JSONResponse(status_code=429, content={"detail": "Too many requests; retry later"})

    return await call_next(request)

# Global engine singleton
engine = UnifiedChessEngine()


class MoveRequest(BaseModel):
    fen: str = Field(default=chess.STARTING_FEN, max_length=512, description="Board FEN string")
    moves: Optional[List[str]] = Field(default=None, max_length=200, description="Move history list (UCI or SAN)")
    persona: str = Field(default="balanced", description="AI persona: balanced, morphy, fischer, capablanca")
    style: Optional[str] = Field(default=None, description="Compatibility alias for persona")
    difficulty: str = Field(default="maximum", description="Beginner, Easy, Medium, Hard, Expert, Maximum")
    time_limit_ms: int = Field(default=800, ge=100, le=5000, description="Max search time in milliseconds")


class EvalRequest(BaseModel):
    fen: str = Field(default=chess.STARTING_FEN, max_length=512, description="Board FEN string")


VALID_STYLES = {"balanced", "standard", "morphy", "fischer", "capablanca"}


def normalize_style(requested: str, style_alias: Optional[str] = None) -> str:
    value = (style_alias or requested or "balanced").strip().lower()
    if value == "standard":
        value = "balanced"
    if value not in VALID_STYLES:
        raise HTTPException(status_code=400, detail=f"Invalid AI style: {value}")
    return value


@app.get("/api/ai/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CHECKMATE Unified AI Engine",
        "personas": ["balanced", "morphy", "fischer", "capablanca"],
        "book_variations": engine.opening_book.total_variations,
        "model_loaded": engine.fastai_model.loaded,
        "engine_ready": True,
    }


@app.get("/health")
def health_alias():
    return health_check()


@app.get("/api/ai/status")
def ai_status():
    return {
        "model_loaded": engine.fastai_model.loaded,
        "model_path": engine.fastai_model.model_path,
        "target_vocabulary_size": len(engine.fastai_model.vocab),
        "stockfish_loaded": engine.stockfish.loaded,
        "stockfish_binary": engine.stockfish.binary,
        "stockfish_version": "19",
        "opening_variations": engine.opening_book.total_variations,
        "personas": ["Standard", "Morphy", "Fischer", "Capablanca"],
    }


@app.get("/api/ai/styles")
def ai_styles():
    return {
        "styles": [
            {"id": "balanced", "name": "Standard", "supported": True},
            {"id": "morphy", "name": "Morphy", "supported": True, "experimental": True},
            {"id": "fischer", "name": "Fischer", "supported": True, "experimental": True},
            {"id": "capablanca", "name": "Capablanca", "supported": True, "experimental": True},
        ]
    }


@app.post("/api/ai/move")
def compute_move(req: MoveRequest):
    try:
        # Validate FEN
        try:
            chess.Board(req.fen)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid FEN string: {e}")

        persona = normalize_style(req.persona, req.style)
        result = engine.get_best_move(
            fen=req.fen,
            moves=req.moves,
            persona_str=persona,
            difficulty=req.difficulty,
            time_limit_ms=req.time_limit_ms,
        )

        if result.get("is_game_over"):
            return result
        if "error" in result and not result.get("move"):
            raise HTTPException(status_code=400, detail=result["error"])

        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Engine inference error: {str(e)}")


@app.post("/api/ai/evaluate")
def evaluate_position(req: EvalRequest):
    try:
        board = chess.Board(req.fen)
        eval_cp = EnsembleEvaluator.evaluate(board)
        win_probs = DatasetCEvaluator.eval_to_win_prob(eval_cp, fullmove=board.fullmove_number)
        opening_info = engine.opening_book.get_opening_info(board)

        return {
            "fen": req.fen,
            "eval_cp": round(eval_cp, 1),
            "win_probabilities": win_probs,
            "turn": "white" if board.turn == chess.WHITE else "black",
            "is_check": board.is_check(),
            "is_game_over": board.is_game_over(),
            "opening": opening_info,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid FEN or evaluation error: {str(e)}")


@app.post("/api/ai/analyze")
def analyze_position(req: EvalRequest):
    try:
        board = chess.Board(req.fen)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid FEN string: {e}")

    eval_cp = EnsembleEvaluator.evaluate(board)
    return {
        "fen": board.fen(),
        "is_game_over": board.is_game_over(),
        "result": board.result() if board.is_game_over() else None,
        "turn": "white" if board.turn == chess.WHITE else "black",
        "in_check": board.is_check(),
        "legal_move_count": board.legal_moves.count(),
        "eval_cp": round(eval_cp, 1),
        "win_probabilities": DatasetCEvaluator.eval_to_win_prob(eval_cp, fullmove=board.fullmove_number),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("ai_engine.server:app", host="127.0.0.1", port=8001, reload=False)
