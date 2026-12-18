import io
from typing import Dict, Iterator

import chess
import chess.pgn
import pandas as pd


def extract_lichess_positions(csv_path: str, max_games: int = 250) -> Iterator[Dict[str, object]]:
    frame = pd.read_csv(csv_path, nrows=max_games)
    for _, row in frame.iterrows():
        board = chess.Board()
        game_id = str(row.get("id", row.get("game_id", "unknown")))
        for ply, san in enumerate(str(row.get("moves", "")).split()):
            if not san:
                break
            try:
                move = board.parse_san(san)
            except ValueError:
                break
            yield {
                "game_id": game_id,
                "fen": board.fen(),
                "next_move_uci": move.uci(),
                "ply": ply,
                "dataset_source": "dataset_c" if "id" in row else "dataset_d",
            }
            board.push(move)
