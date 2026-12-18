"""
ai_engine/search.py — Minimax with Alpha-Beta Pruning, Quiescence & Move Ordering

Searches game trees to determine the optimal move using:
- Alpha-Beta minimax pruning
- Quiescence search on captures to eliminate the horizon effect
- MVV-LVA move ordering & persona-weighted priority
- Iterative deepening with timeout guards
"""

import time
from typing import Optional, Tuple, List
import chess
from ai_engine.evaluator import EnsembleEvaluator, PIECE_VALUES
from ai_engine.personas import GrandmasterPersona, PersonaType


class AlphaBetaSearch:
    def __init__(
        self,
        persona: Optional[GrandmasterPersona] = None,
        max_depth: int = 3,
        time_limit_ms: int = 800,
    ):
        self.persona = persona or GrandmasterPersona(PersonaType.BALANCED)
        self.max_depth = max_depth
        self.time_limit_sec = time_limit_ms / 1000.0
        self.nodes_evaluated = 0
        self.start_time = 0.0
        self.is_timed_out = False

    def _score_move_for_ordering(
        self, board: chess.Board, move: chess.Move
    ) -> float:
        """
        Calculates move priority for search pruning (MVV-LVA + checks + persona).
        """
        score = 0.0

        # MVV-LVA (Most Valuable Victim - Least Valuable Attacker)
        if board.is_capture(move):
            victim = board.piece_at(move.to_square)
            attacker = board.piece_at(move.from_square)
            victim_val = PIECE_VALUES.get(victim.piece_type, 100) if victim else 100
            attacker_val = PIECE_VALUES.get(attacker.piece_type, 100) if attacker else 100
            score += 10000.0 + (victim_val * 10 - attacker_val)

        # Promotion
        if move.promotion:
            score += 9000.0

        # Check
        if board.gives_check(move):
            score += 500.0

        # Persona style bias for move ordering
        if self.persona and self.persona.persona_type != PersonaType.BALANCED:
            score += self.persona.get_style_bonus(board, move)

        return score

    def _get_ordered_moves(
        self, board: chess.Board, only_captures: bool = False
    ) -> List[chess.Move]:
        if only_captures:
            moves = [m for m in board.legal_moves if board.is_capture(m) or m.promotion]
        else:
            moves = list(board.legal_moves)

        moves.sort(key=lambda m: self._score_move_for_ordering(board, m), reverse=True)
        return moves

    def _quiescence(
        self, board: chess.Board, alpha: float, beta: float, depth: int
    ) -> float:
        self.nodes_evaluated += 1

        # Check timeout every 512 nodes
        if (self.nodes_evaluated & 511) == 0:
            if time.time() - self.start_time > self.time_limit_sec:
                self.is_timed_out = True
                return alpha

        # Stand-pat score
        stand_pat = EnsembleEvaluator.evaluate(board)
        if not board.turn:  # Black's turn: invert score so max is always active player
            stand_pat = -stand_pat

        if stand_pat >= beta:
            return beta
        if alpha < stand_pat:
            alpha = stand_pat

        if depth <= 0:
            return stand_pat

        captures = self._get_ordered_moves(board, only_captures=True)
        for move in captures:
            board.push(move)
            score = -self._quiescence(board, -beta, -alpha, depth - 1)
            board.pop()

            if self.is_timed_out:
                return alpha

            if score >= beta:
                return beta
            if score > alpha:
                alpha = score

        return alpha

    def _alphabeta(
        self, board: chess.Board, depth: int, alpha: float, beta: float
    ) -> float:
        self.nodes_evaluated += 1

        # Timeout check
        if (self.nodes_evaluated & 511) == 0:
            if time.time() - self.start_time > self.time_limit_sec:
                self.is_timed_out = True
                return alpha

        # Terminal conditions
        if board.is_checkmate():
            return -99999.0 + (self.max_depth - depth)  # Favor faster mates
        if board.is_stalemate() or board.is_insufficient_material():
            return 0.0

        if depth <= 0:
            return self._quiescence(board, alpha, beta, depth=2)

        ordered_moves = self._get_ordered_moves(board)
        if not ordered_moves:
            return 0.0

        for move in ordered_moves:
            board.push(move)
            score = -self._alphabeta(board, depth - 1, -beta, -alpha)
            board.pop()

            if self.is_timed_out:
                return alpha

            if score >= beta:
                return beta  # Beta cutoff
            if score > alpha:
                alpha = score

        return alpha

    def search(
        self, board: chess.Board
    ) -> Tuple[Optional[chess.Move], float, int, int]:
        """
        Executes iterative deepening search.
        Returns: (best_move, eval_cp, depth_reached, nodes_evaluated)
        """
        self.nodes_evaluated = 0
        self.start_time = time.time()
        self.is_timed_out = False

        legal_moves = list(board.legal_moves)
        if not legal_moves:
            return None, 0.0, 0, 0

        # Default fallback move
        best_move = legal_moves[0]
        best_eval = 0.0
        depth_reached = 1

        # Iterative deepening
        for current_depth in range(1, self.max_depth + 1):
            current_best_move = None
            current_best_eval = -float("inf")
            alpha = -float("inf")
            beta = float("inf")

            ordered_moves = self._get_ordered_moves(board)

            for move in ordered_moves:
                board.push(move)
                # Negamax call
                score = -self._alphabeta(board, current_depth - 1, -beta, -alpha)
                board.pop()

                if self.is_timed_out:
                    break

                # Apply Persona candidate weighting to root move choice
                if self.persona and self.persona.persona_type != PersonaType.BALANCED:
                    candidate_score = self.persona.evaluate_candidate_move(
                        board, move, score
                    )
                else:
                    candidate_score = score

                if candidate_score > current_best_eval:
                    current_best_eval = candidate_score
                    current_best_move = move

                if score > alpha:
                    alpha = score

            if not self.is_timed_out and current_best_move is not None:
                best_move = current_best_move
                best_eval = current_best_eval
                depth_reached = current_depth

            if self.is_timed_out:
                break

        # Normalize score to White perspective
        white_perspective_eval = best_eval if board.turn == chess.WHITE else -best_eval

        return best_move, white_perspective_eval, depth_reached, self.nodes_evaluated
