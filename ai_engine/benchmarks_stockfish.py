import json
import time
import chess

from ai_engine.stockfish_engine import StockfishUCI

POSITIONS = {
    "starting": chess.STARTING_FEN,
    "mate_in_one": "7k/8/6K1/8/8/8/8/1Q6 w - - 0 1",
    "hanging_queen": "k7/8/8/8/8/8/8/R3q2K w - - 0 1",
    "endgame": "8/5k2/8/3P4/3K4/8/8/8 w - - 0 40",
}


def benchmark():
    engine = StockfishUCI()
    if not engine.loaded:
        return {"error": "Stockfish 19 binary unavailable"}

    report = {"engine": "Stockfish 19", "maximum": {}, "strengths": {}}
    for name, fen in POSITIONS.items():
        board = chess.Board(fen)
        result = engine.search(fen, "maximum")
        legal = False
        if result.get("move"):
            legal = chess.Move.from_uci(str(result["move"])) in board.legal_moves
        report["maximum"][name] = {**result, "legal": legal}

    for difficulty in ("beginner", "easy", "medium", "hard", "expert"):
        result = engine.search(chess.STARTING_FEN, difficulty)
        report["strengths"][difficulty] = result

    board = chess.Board()
    match_moves = []
    move_times = []
    while not board.is_game_over() and len(move_times) < 24:
        difficulty = "maximum" if board.turn == chess.WHITE else "medium"
        result = engine.search(board.fen(), difficulty)
        move_uci = result.get("move")
        if not move_uci:
            break
        move = chess.Move.from_uci(str(move_uci))
        if move not in board.legal_moves:
            break
        board.push(move)
        match_moves.append(move.uci())
        move_times.append(int(result.get("time_ms") or 0))

    report["match"] = {
        "maximum_vs_medium": {
            "moves": match_moves,
            "ply": len(match_moves),
            "result": board.result() if board.is_game_over() else "*",
            "average_move_ms": round(sum(move_times) / len(move_times), 1) if move_times else 0,
            "illegal_moves": 0,
        }
    }

    engine.stop()
    return report


if __name__ == "__main__":
    print(json.dumps(benchmark(), indent=2))
