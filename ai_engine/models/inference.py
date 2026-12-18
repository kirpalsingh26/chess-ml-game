import os
import time
from typing import Dict, List, Optional

import chess
import torch


class FastAIChessModel:
    def __init__(self, model_path: Optional[str] = None):
        root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.model_path = model_path or os.path.join(root, "chess_fastai_model.pkl")
        self.learner = None
        self.vocab: List[str] = []
        self.loaded = False
        if os.path.exists(self.model_path):
            self.load()

    def load(self) -> None:
        from fastai.tabular.all import load_learner

        self.learner = load_learner(self.model_path)
        vocab = self.learner.dls.vocab
        self.vocab = [str(value) for value in vocab]
        self.loaded = True

    def rank_legal_moves(self, board: chess.Board, style: str) -> List[Dict[str, object]]:
        if not self.loaded:
            return []

        import pandas as pd

        row = {}
        for square in chess.SQUARES:
            piece = board.piece_at(square)
            row[f"sq_{square}"] = piece.symbol() if piece else "empty"
        row["turn"] = "w" if board.turn else "b"
        row["castling"] = board.castling_xfen() or "None"
        row["phase"] = (
            "opening"
            if board.fullmove_number <= 10 and len(board.piece_map()) >= 28
            else "endgame"
            if len(board.piece_map()) <= 14
            else "middlegame"
        )
        row["style"] = style.capitalize()

        started = time.time()
        with torch.inference_mode():
            _, _, probabilities = self.learner.predict(pd.Series(row))

        legal = {move.uci(): move for move in board.legal_moves}
        ranked = []
        for index in torch.argsort(probabilities, descending=True):
            move_uci = self.vocab[index.item()]
            if move_uci in legal:
                ranked.append({
                    "move": move_uci,
                    "probability": float(probabilities[index].item()),
                })
        return ranked
