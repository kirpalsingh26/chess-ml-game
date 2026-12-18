import chess


def encode_board(board: chess.Board, style: str = "Standard") -> dict:
    row = {}
    for square in chess.SQUARES:
        piece = board.piece_at(square)
        row[f"sq_{square}"] = piece.symbol() if piece else "empty"
    row["turn"] = "w" if board.turn == chess.WHITE else "b"
    row["castling"] = board.castling_xfen() or "None"
    row["en_passant"] = chess.square_name(board.ep_square) if board.ep_square is not None else "None"
    row["halfmove"] = board.halfmove_clock
    row["move_number"] = board.fullmove_number
    row["phase"] = (
        "opening" if board.fullmove_number <= 10 and len(board.piece_map()) >= 28
        else "endgame" if len(board.piece_map()) <= 14
        else "middlegame"
    )
    row["style"] = style
    return row
