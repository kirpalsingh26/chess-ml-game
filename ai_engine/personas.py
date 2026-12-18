"""
ai_engine/personas.py — Grandmaster Stylistic Personas (Dataset A)

Wraps trained Grandmaster move prediction models (Morphy, Fischer, Capablanca)
and blends them with authentic historical stylistic heuristics:
- Morphy: Romantic attacking, king pressure, tactical sacrifices, rapid development.
- Fischer: Dynamic precision, active centralization, tactical clarity, bishop activity.
- Capablanca: Positional harmony, endgame simplification, clean pawn structures.
"""

import os
import joblib
import numpy as np
from enum import Enum
from typing import Dict, Optional, Tuple, Any
import chess

MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")

PIECE_MAP = {
    None: 0, "P": 1, "N": 2, "B": 3, "R": 4, "Q": 5, "K": 6,
    "p": -1, "n": -2, "b": -3, "r": -4, "q": -5, "k": -6
}


class PersonaType(str, Enum):
    BALANCED = "balanced"
    MORPHY = "morphy"
    FISCHER = "fischer"
    CAPABLANCA = "capablanca"


class GrandmasterPersona:
    def __init__(self, persona_type: PersonaType):
        self.persona_type = persona_type
        self.model = None
        self._load_model()

    def _load_model(self):
        if self.persona_type == PersonaType.BALANCED:
            return
        model_path = os.path.join(MODELS_DIR, f"{self.persona_type.value}_model.joblib")
        if os.path.exists(model_path):
            try:
                self.model = joblib.load(model_path)
            except Exception as e:
                print(f"[Persona] Warning loading model for {self.persona_type}: {e}")

    def extract_features(self, board: chess.Board, move: chess.Move) -> np.ndarray:
        """
        Extracts 192-dimensional vector matching dataset_a structure:
        64 board squares (piece values) + 64 from-squares + 64 to-squares.
        """
        board_features = np.zeros(64, dtype=np.float32)
        for sq in chess.SQUARES:
            piece = board.piece_at(sq)
            board_features[sq] = PIECE_MAP.get(piece.symbol() if piece else None, 0)

        from_feat = np.zeros(64, dtype=np.float32)
        to_feat = np.zeros(64, dtype=np.float32)
        from_feat[move.from_square] = 1.0
        to_feat[move.to_square] = 1.0

        return np.concatenate([board_features, from_feat, to_feat])

    def predict_move_prob(self, board: chess.Board, move: chess.Move) -> float:
        """
        Returns probability [0.0, 1.0] that this move is chosen by the Grandmaster.
        """
        if not self.model:
            return 0.5
        try:
            feat = self.extract_features(board, move).reshape(1, -1)
            # Probability of good_move == 1
            prob = self.model.predict_proba(feat)[0][1]
            return float(prob)
        except Exception:
            return 0.5

    def get_style_bonus(self, board: chess.Board, move: chess.Move) -> float:
        """
        Computes centipawn stylistic bonus matching the historic GM profile.
        """
        if self.persona_type == PersonaType.BALANCED:
            return 0.0

        bonus = 0.0
        piece = board.piece_at(move.from_square)
        if not piece:
            return 0.0

        is_white = board.turn == chess.WHITE
        enemy_king_sq = board.king(not is_white)

        # 1. Paul Morphy: Romantic attacking, king attacks, early development, sacrifices
        if self.persona_type == PersonaType.MORPHY:
            # Check bonus
            if board.gives_check(move):
                bonus += 45.0

            # Proximity to enemy king
            if enemy_king_sq is not None:
                orig_dist = chess.square_distance(move.from_square, enemy_king_sq)
                new_dist = chess.square_distance(move.to_square, enemy_king_sq)
                if new_dist < orig_dist:
                    bonus += (orig_dist - new_dist) * 12.0

            # Rapid minor piece development in early game
            if board.fullmove_number <= 12 and piece.piece_type in (chess.KNIGHT, chess.BISHOP):
                bonus += 25.0

            # Open file rook placement
            if piece.piece_type == chess.ROOK:
                file_idx = chess.square_file(move.to_square)
                pawns_on_file = sum(
                    1 for r in range(8)
                    if board.piece_at(chess.square(file_idx, r)) and
                    board.piece_at(chess.square(file_idx, r)).piece_type == chess.PAWN
                )
                if pawns_on_file == 0:
                    bonus += 35.0  # Open file
                elif pawns_on_file == 1:
                    bonus += 18.0  # Semi-open file

        # 2. Bobby Fischer: Dynamic precision, centralization, active bishop pair, relentless attack
        elif self.persona_type == PersonaType.FISCHER:
            # Central control squares (d4, e4, d5, e5, c4, f4, c5, f5)
            center_squares = {chess.D4, chess.E4, chess.D5, chess.E5, chess.C4, chess.F4, chess.C5, chess.F5}
            if move.to_square in center_squares:
                bonus += 30.0

            # Bishop on open diagonals
            if piece.piece_type == chess.BISHOP:
                bonus += 24.0

            # Sharp captures
            if board.is_capture(move):
                bonus += 20.0

            # Aggressive pawn pushes
            if piece.piece_type == chess.PAWN:
                if is_white and chess.square_rank(move.to_square) >= 4:
                    bonus += 15.0
                elif not is_white and chess.square_rank(move.to_square) <= 3:
                    bonus += 15.0

        # 3. Jose Raul Capablanca: Positional clarity, endgame simplification, prophylaxis
        elif self.persona_type == PersonaType.CAPABLANCA:
            # Rook on 7th rank
            seventh_rank = 6 if is_white else 1
            if piece.piece_type == chess.ROOK and chess.square_rank(move.to_square) == seventh_rank:
                bonus += 50.0

            # Queen trades when leading in material or in late game
            target_piece = board.piece_at(move.to_square)
            if piece.piece_type == chess.QUEEN and target_piece and target_piece.piece_type == chess.QUEEN:
                bonus += 40.0

            # Endgame king activity
            total_pieces = len(board.piece_map())
            if total_pieces <= 12 and piece.piece_type == chess.KING:
                center_dist = chess.square_distance(move.to_square, chess.E4)
                bonus += max(0, (4 - center_dist)) * 15.0

            # Solid pawn moves (avoiding overextension)
            if piece.piece_type == chess.PAWN and chess.square_file(move.to_square) in (2, 3, 4, 5):
                bonus += 12.0

        return bonus

    def evaluate_candidate_move(
        self, board: chess.Board, move: chess.Move, base_eval_cp: float
    ) -> float:
        """
        Combines standard positional centipawn eval with the ML prediction and style heuristics.
        """
        if self.persona_type == PersonaType.BALANCED:
            return base_eval_cp

        ml_prob = self.predict_move_prob(board, move)
        # Scale probability around 0.5: [0.0, 1.0] -> [-100, +100] cp
        ml_score = (ml_prob - 0.5) * 160.0
        style_bonus = self.get_style_bonus(board, move)

        return base_eval_cp + ml_score + style_bonus
