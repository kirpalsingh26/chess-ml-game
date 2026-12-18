"""
ai_engine/tests/test_ai_engine.py — Comprehensive Unit Tests for Unified Chess Engine

Validates:
1. Opening Phase (Dataset B): ECO book lookups and theoretical continuations.
2. Persona Mode (Dataset A): Morphy, Fischer, and Capablanca move scoring & models.
3. Middlegame & Outcome Evaluation (Datasets C & D): Tapered PST, win probabilities, priors.
4. Fallback & Legality Guard: Guarantees legal moves in check, complex tactics, and endgames.
"""

import unittest
import chess
from ai_engine.engine import UnifiedChessEngine
from ai_engine.openings import ECOOpeningBook
from ai_engine.personas import GrandmasterPersona, PersonaType
from ai_engine.evaluator import EnsembleEvaluator, DatasetCEvaluator, DatasetDEvaluator
from ai_engine.search import AlphaBetaSearch


class TestUnifiedChessEngine(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = UnifiedChessEngine()

    # --- 1. DATASET B: OPENING BOOK TESTS ---
    def test_opening_book_start_position(self):
        board = chess.Board()
        book = self.engine.opening_book
        book_move = book.get_book_move(board)
        self.assertIsNotNone(book_move)
        self.assertIn(book_move.uci, [m.uci() for m in board.legal_moves])
        self.assertIn(book_move.san, ["e4", "d4", "c4", "Nf3"])

    def test_opening_book_ruy_lopez_continuation(self):
        board = chess.Board()
        for m in ["e4", "e5", "Nf3", "Nc6", "Bb5"]:
            board.push_san(m)
        book_moves = self.engine.opening_book.get_book_moves(board)
        self.assertGreater(len(book_moves), 0)
        # Should include standard theory like a6 (Morphy defense) or Nf6 (Berlin)
        candidate_sans = [bm.san for bm in book_moves]
        self.assertTrue(any(san in candidate_sans for san in ["a6", "Nf6", "d6", "Bc5"]))

    # --- 2. DATASET A: GRANDMASTER PERSONA TESTS ---
    def test_personas_prediction_and_legality(self):
        board = chess.Board("r1bqk2r/pp2bppp/2n1pn2/2pp4/2PP4/2N1PN2/PP2BPPP/R1BQK2R w KQkq - 4 7")
        for persona_type in [PersonaType.BALANCED, PersonaType.MORPHY, PersonaType.FISCHER, PersonaType.CAPABLANCA]:
            res = self.engine.get_best_move(board.fen(), persona_str=persona_type.value, difficulty="intermediate")
            self.assertIn("move", res)
            chosen = chess.Move.from_uci(res["move"])
            self.assertIn(chosen, board.legal_moves, f"Move {chosen} by {persona_type} must be legal")
            self.assertIn("win_probabilities", res)
            self.assertEqual(res["persona"], persona_type.value)

    def test_morphy_attacking_bias(self):
        # Open tactical position with kingside attacking opportunity
        board = chess.Board("r1b2rk1/pp1nqppp/2p1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 9")
        persona_morphy = GrandmasterPersona(PersonaType.MORPHY)
        # Check moves pushing toward enemy king receive positive style bonus
        move_e4 = chess.Move.from_uci("e3e4")
        if move_e4 in board.legal_moves:
            bonus = persona_morphy.get_style_bonus(board, move_e4)
            self.assertGreaterEqual(bonus, 0.0)

    # --- 3. DATASETS C & D: EVALUATION & OUTCOME MODEL TESTS ---
    def test_evaluator_symmetry_and_win_probs(self):
        board = chess.Board()
        eval_score = EnsembleEvaluator.evaluate(board)
        self.assertEqual(eval_score, 0.0, "Starting position must be symmetrically equal (0.0 cp)")

        probs = DatasetCEvaluator.eval_to_win_prob(eval_score, fullmove=1)
        self.assertAlmostEqual(probs["white"], probs["black"], places=2)
        total_p = probs["white"] + probs["draw"] + probs["black"]
        self.assertAlmostEqual(total_p, 1.0, places=2)

    def test_dataset_d_opening_prior(self):
        prior_sicilian = DatasetDEvaluator.get_opening_prior("Sicilian Defense: Najdorf")
        prior_qg = DatasetDEvaluator.get_opening_prior("Queen's Gambit Declined")
        # Sicilian has empirical edge for Black in Lichess games
        self.assertLess(prior_sicilian, 0.0)
        # Queen's Gambit has empirical edge for White in Lichess games
        self.assertGreater(prior_qg, 0.0)

    # --- 4. FALLBACK & LEGALITY GUARD TESTS ---
    def test_check_evasion_legality(self):
        # White King is in check from Black Rook on e1
        board = chess.Board("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1")
        self.assertTrue(board.is_check())
        res = self.engine.get_best_move(board.fen(), persona_str="balanced")
        chosen = chess.Move.from_uci(res["move"])
        self.assertIn(chosen, board.legal_moves, "Move chosen under check MUST be strictly legal")

    def test_mate_in_one_execution(self):
        # Black king on h8, White Queen on g7 is checkmate
        board = chess.Board("6k1/5ppp/8/8/8/8/1Q6/4K3 w - - 0 1")
        # Mate in 1 with Qb8#
        searcher = AlphaBetaSearch(max_depth=2)
        best_move, score, depth, nodes = searcher.search(board)
        self.assertEqual(best_move, chess.Move.from_uci("b2b8"), "Should identify winning back-rank checkmate")

    def test_sub_second_performance(self):
        board = chess.Board("r1bq1rk1/ppp2ppp/2np1n2/1B2p3/1b2P3/2NP1N2/PPPB1PPP/R2QK2R w KQ - 0 7")
        res = self.engine.get_best_move(board.fen(), difficulty="intermediate", time_limit_ms=600)
        self.assertLess(res["time_ms"], 800, f"Inference took {res['time_ms']}ms, expected < 800ms")


if __name__ == "__main__":
    unittest.main()
