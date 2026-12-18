"""
ai_engine/engine.py — Unified Chess Inference Engine Orchestrator

Integrates all 4 modules:
1. Dataset B: Instant ECO Opening Book lookup.
2. Dataset A: Grandmaster Stylistic Personas (Morphy, Fischer, Capablanca).
3. Dataset C & D: Positional, Material, and Outcome Evaluation.
4. Fallback & Legality Guard: Guarantees 100% legal moves via python-chess.
"""

import time
from typing import Optional, List, Dict, Any
import chess

from ai_engine.openings import ECOOpeningBook, BookMove
from ai_engine.personas import GrandmasterPersona, PersonaType
from ai_engine.evaluator import EnsembleEvaluator, DatasetCEvaluator
from ai_engine.search import AlphaBetaSearch
from ai_engine.models.inference import FastAIChessModel
from ai_engine.stockfish_engine import StockfishUCI


class UnifiedChessEngine:
    def __init__(self):
        print("[UnifiedChessEngine] Initializing Opening Book and Personas...")
        self.opening_book = ECOOpeningBook()
        self.fastai_model = FastAIChessModel()
        self.stockfish = StockfishUCI()
        self.personas: Dict[PersonaType, GrandmasterPersona] = {
            PersonaType.BALANCED: GrandmasterPersona(PersonaType.BALANCED),
            PersonaType.MORPHY: GrandmasterPersona(PersonaType.MORPHY),
            PersonaType.FISCHER: GrandmasterPersona(PersonaType.FISCHER),
            PersonaType.CAPABLANCA: GrandmasterPersona(PersonaType.CAPABLANCA),
        }
        print("[UnifiedChessEngine] Initialization complete.")

    def _determine_phase(self, board: chess.Board) -> str:
        piece_count = len(board.piece_map())
        if board.fullmove_number <= 10 and piece_count >= 28:
            return "opening"
        elif piece_count <= 14:
            return "endgame"
        else:
            return "middlegame"

    def get_best_move(
        self,
        fen: str,
        moves: Optional[List[str]] = None,
        persona_str: str = "balanced",
        difficulty: str = "master",
        time_limit_ms: int = 800,
    ) -> Dict[str, Any]:
        """
        Main inference entrypoint.
        """
        start_time = time.time()

        # 1. Parse board from FEN or replay moves
        board = chess.Board(fen)
        if moves:
            # Replay moves to ensure full game state tracking
            board = chess.Board()
            for m in moves:
                try:
                    if len(m) >= 4 and m[0] in "abcdefgh" and m[1] in "12345678":
                        board.push_uci(m)
                    else:
                        board.push_san(m)
                except Exception:
                    pass

        # Terminal check
        if board.is_game_over():
            return {
                "error": "Game is already over",
                "is_game_over": True,
                "result": board.result(),
            }

        # Validate persona
        try:
            p_type = PersonaType(persona_str.lower())
        except ValueError:
            p_type = PersonaType.BALANCED
        persona = self.personas.get(p_type, self.personas[PersonaType.BALANCED])

        normalized_difficulty = difficulty.lower()
        aliases = {
            "casual": "beginner",
            "club": "easy",
            "intermediate": "medium",
            "advanced": "hard",
            "master": "expert",
        }
        normalized_difficulty = aliases.get(normalized_difficulty, normalized_difficulty)
        if normalized_difficulty not in ("beginner", "easy", "medium", "hard", "expert", "maximum"):
            normalized_difficulty = "maximum"

        stockfish_result = self.stockfish.search(board.fen(), normalized_difficulty)
        if stockfish_result.get("move"):
            move = chess.Move.from_uci(str(stockfish_result["move"]))
            san = board.san(move)
            elapsed_ms = int((time.time() - start_time) * 1000)
            return {
                "move": move.uci(),
                "from": move.uci()[:2],
                "to": move.uci()[2:4],
                "promotion": move.uci()[4:] if len(move.uci()) > 4 else None,
                "san": san,
                "is_book_move": False,
                "source": "stockfish",
                "confidence": None,
                "opening": None,
                "persona": p_type.value,
                "eval_cp": stockfish_result.get("evaluation"),
                "win_probabilities": None,
                "phase": self._determine_phase(board),
                "depth": stockfish_result.get("depth"),
                "nodes": stockfish_result.get("nodes"),
                "time_ms": elapsed_ms,
                "difficulty": normalized_difficulty,
                "limit_strength": stockfish_result.get("limit_strength"),
                "skill_level": stockfish_result.get("skill_level"),
            }

        # Configure search depth by difficulty
        depth_map = {
            "beginner": 1,
            "easy": 2,
            "intermediate": 3,
            "advanced": 3,
            "expert": 4,
            "master": 4,
            "maximum": 5,
        }
        search_depth = depth_map.get(difficulty.lower(), 3)

        # 2. Phase 1: Check Opening Book (Dataset B)
        opening_info = self.opening_book.get_opening_info(board)
        book_move: Optional[BookMove] = None

        # Check book in early game (first 16 full moves)
        if board.fullmove_number <= 16:
            book_move = self.opening_book.get_book_move(board, prefer_mainline=True)

        if book_move:
            chess_move = chess.Move.from_uci(book_move.uci)
            if chess_move in board.legal_moves:
                san = board.san(chess_move)
                board.push(chess_move)
                eval_cp = EnsembleEvaluator.evaluate(board, opening_name=book_move.name)
                board.pop()

                win_probs = DatasetCEvaluator.eval_to_win_prob(eval_cp, fullmove=board.fullmove_number)
                elapsed_ms = int((time.time() - start_time) * 1000)

                return {
                    "move": book_move.uci,
                    "from": book_move.uci[:2],
                    "to": book_move.uci[2:4],
                    "promotion": book_move.uci[4:] if len(book_move.uci) > 4 else None,
                    "san": san,
                    "is_book_move": True,
                    "opening": {
                        "eco": book_move.eco,
                        "name": book_move.name,
                    },
                    "persona": p_type.value,
                    "eval_cp": round(eval_cp, 1),
                    "win_probabilities": win_probs,
                    "phase": "opening",
                    "depth": 1,
                    "nodes": 1,
                    "time_ms": elapsed_ms,
                }

        # 3. Phase 2: use the exported FastAI move classifier when available.
        if self.fastai_model.loaded:
            fastai_ranked = self.fastai_model.rank_legal_moves(board, p_type.value)
            if fastai_ranked:
                best = fastai_ranked[0]
                chosen_move = chess.Move.from_uci(str(best["move"]))
                san = board.san(chosen_move)
                eval_cp = EnsembleEvaluator.evaluate(board)
                win_probs = DatasetCEvaluator.eval_to_win_prob(eval_cp, fullmove=board.fullmove_number)
                elapsed_ms = int((time.time() - start_time) * 1000)
                phase = self._determine_phase(board)
                return {
                    "move": chosen_move.uci(),
                    "from": chosen_move.uci()[:2],
                    "to": chosen_move.uci()[2:4],
                    "promotion": chosen_move.uci()[4:] if len(chosen_move.uci()) > 4 else None,
                    "san": san,
                    "is_book_move": False,
                    "source": "fastai_model",
                    "confidence": float(best["probability"]),
                    "top_moves": fastai_ranked[:3],
                    "opening": opening_info,
                    "persona": p_type.value,
                    "eval_cp": round(eval_cp, 1),
                    "win_probabilities": win_probs,
                    "phase": phase,
                    "depth": 0,
                    "nodes": 0,
                    "time_ms": elapsed_ms,
                }

        # 4. Phase 3: Search using Personas & Evaluator (Datasets A, C, D)
        searcher = AlphaBetaSearch(
            persona=persona,
            max_depth=search_depth,
            time_limit_ms=time_limit_ms,
        )

        chosen_move, eval_cp, depth_reached, nodes = searcher.search(board)

        # 4. Fallback & Legality Guard
        if not chosen_move or chosen_move not in board.legal_moves:
            legal_moves = list(board.legal_moves)
            if not legal_moves:
                return {"error": "No legal moves available", "is_game_over": True}
            chosen_move = legal_moves[0]

        uci_str = chosen_move.uci()
        san = board.san(chosen_move)

        # Outcome win probability
        win_probs = DatasetCEvaluator.eval_to_win_prob(eval_cp, fullmove=board.fullmove_number)
        elapsed_ms = int((time.time() - start_time) * 1000)
        phase = self._determine_phase(board)

        return {
            "move": uci_str,
            "from": uci_str[:2],
            "to": uci_str[2:4],
            "promotion": uci_str[4:] if len(uci_str) > 4 else None,
            "san": san,
            "is_book_move": False,
            "opening": opening_info,
            "persona": p_type.value,
            "eval_cp": round(eval_cp, 1),
            "win_probabilities": win_probs,
            "phase": phase,
            "depth": depth_reached,
            "nodes": nodes,
            "time_ms": elapsed_ms,
        }
