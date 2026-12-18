"""
ai_engine/openings.py — Opening Book & ECO Taxonomy Module (Dataset B)

Parses and indexes the curated ECO opening book from dataset_b (a.tsv - e.tsv),
mapping positions (by EPD and normalized FEN) to theoretical continuation book moves,
ECO classification codes, and official opening names.
"""

import os
import glob
import io
import pickle
from typing import Optional, List, Dict, Any
import chess
import chess.pgn


class BookMove:
    def __init__(self, uci: str, san: str, eco: str, name: str, weight: int = 1):
        self.uci = uci
        self.san = san
        self.eco = eco
        self.name = name
        self.weight = weight

    def to_dict(self) -> Dict[str, Any]:
        return {
            "uci": self.uci,
            "san": self.san,
            "eco": self.eco,
            "name": self.name,
            "weight": self.weight,
        }

    def __repr__(self) -> str:
        return f"<BookMove {self.san} ({self.uci}) [{self.eco}: {self.name}] w={self.weight}>"


class ECOOpeningBook:
    def __init__(self, tsv_dir: Optional[str] = None, cache_path: Optional[str] = None):
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.tsv_dir = tsv_dir or os.path.join(base_dir, "chess AI model", "dataset_b")
        self.cache_path = cache_path or os.path.join(
            os.path.dirname(os.path.abspath(__file__)), "models", "openings_cache.pkl"
        )
        
        # Mapping from EPD string -> Dict[uci_move, BookMove]
        self.book_by_epd: Dict[str, Dict[str, BookMove]] = {}
        # Mapping from EPD string -> latest matched opening info
        self.info_by_epd: Dict[str, Dict[str, str]] = {}
        
        self.total_variations = 0
        self._load_or_build()

    def _epd_key(self, board: chess.Board) -> str:
        """Normalized EPD key without halfmove clock and fullmove number."""
        return board.epd()

    def _load_or_build(self):
        if os.path.exists(self.cache_path):
            try:
                with open(self.cache_path, "rb") as f:
                    data = pickle.load(f)
                    self.book_by_epd = data["book_by_epd"]
                    self.info_by_epd = data["info_by_epd"]
                    self.total_variations = data.get("total_variations", len(self.book_by_epd))
                    return
            except Exception:
                pass

        self._build_index()
        self._save_cache()

    def _build_index(self):
        tsv_files = sorted(glob.glob(os.path.join(self.tsv_dir, "*.tsv")))
        if not tsv_files:
            return

        for tsv_file in tsv_files:
            try:
                with open(tsv_file, "r", encoding="utf-8") as f:
                    # skip header
                    header = f.readline()
                    for line in f:
                        line = line.strip()
                        if not line:
                            continue
                        cols = line.split("\t")
                        if len(cols) < 3:
                            continue
                        eco, name, pgn_str = cols[0], cols[1], cols[2]
                        self._index_pgn(eco, name, pgn_str)
            except Exception as e:
                print(f"[ECOOpeningBook] Warning reading {tsv_file}: {e}")

    def _index_pgn(self, eco: str, name: str, pgn_str: str):
        try:
            game = chess.pgn.read_game(io.StringIO(pgn_str))
            if not game:
                return

            board = game.board()
            for move in game.mainline_moves():
                epd = self._epd_key(board)
                uci = move.uci()
                san = board.san(move)

                if epd not in self.book_by_epd:
                    self.book_by_epd[epd] = {}
                    self.info_by_epd[epd] = {"eco": eco, "name": name}

                if uci in self.book_by_epd[epd]:
                    self.book_by_epd[epd][uci].weight += 1
                else:
                    self.book_by_epd[epd][uci] = BookMove(
                        uci=uci, san=san, eco=eco, name=name, weight=1
                    )

                board.push(move)

            # Record final position info
            final_epd = self._epd_key(board)
            self.info_by_epd[final_epd] = {"eco": eco, "name": name}
            self.total_variations += 1

        except Exception:
            pass

    def _save_cache(self):
        try:
            os.makedirs(os.path.dirname(self.cache_path), exist_ok=True)
            with open(self.cache_path, "wb") as f:
                pickle.dump(
                    {
                        "book_by_epd": self.book_by_epd,
                        "info_by_epd": self.info_by_epd,
                        "total_variations": self.total_variations,
                    },
                    f,
                    protocol=pickle.HIGHEST_PROTOCOL,
                )
        except Exception as e:
            print(f"[ECOOpeningBook] Could not cache opening book: {e}")

    def get_book_moves(self, board: chess.Board) -> List[BookMove]:
        """Returns all theoretical book moves available in the current position."""
        epd = self._epd_key(board)
        moves_dict = self.book_by_epd.get(epd, {})
        legal_ucis = {m.uci() for m in board.legal_moves}
        return [bm for uci, bm in moves_dict.items() if uci in legal_ucis]

    def get_book_move(
        self, board: chess.Board, prefer_mainline: bool = True
    ) -> Optional[BookMove]:
        """
        Picks the best or weighted-random theoretical move from the opening book.
        Returns None if the position is out of book theory.
        """
        candidates = self.get_book_moves(board)
        if not candidates:
            return None

        # Opening selection is deterministic and legal. Production fallback must not be random.
        return max(candidates, key=lambda bm: (bm.weight, bm.uci))

    def get_opening_info(self, board: chess.Board) -> Optional[Dict[str, str]]:
        """Returns ECO code and opening name if position is recognized."""
        epd = self._epd_key(board)
        return self.info_by_epd.get(epd, None)
