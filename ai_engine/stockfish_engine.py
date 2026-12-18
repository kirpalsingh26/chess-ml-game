import os
import shutil
import subprocess
import threading
import time
from typing import Dict, Optional

import chess


DIFFICULTIES = {
    "beginner": {"elo": 1320, "skill": 3, "depth": 8, "time_ms": 250},
    "easy": {"elo": 1500, "skill": 6, "depth": 10, "time_ms": 400},
    "medium": {"elo": 1700, "skill": 10, "depth": 12, "time_ms": 700},
    "hard": {"elo": 2100, "skill": 16, "depth": 16, "time_ms": 1200},
    "expert": {"elo": 2600, "skill": 19, "depth": 20, "time_ms": 2000},
    "maximum": {"elo": None, "skill": 20, "depth": 24, "time_ms": 3000},
}


class StockfishUCI:
    def __init__(self, binary: Optional[str] = None):
        self.binary = binary or os.environ.get("STOCKFISH_PATH") or shutil.which("stockfish")
        self.process: Optional[subprocess.Popen] = None
        self.lock = threading.RLock()
        self.loaded = bool(self.binary)
        self.last_result: Dict[str, object] = {}
        if self.loaded:
            self.start()

    def start(self) -> None:
        if self.process is not None:
            return
        self.process = subprocess.Popen(
            [self.binary],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            bufsize=1,
        )
        self.process.stdin.write("uci\n")
        self.process.stdin.flush()
        while True:
            line = self.process.stdout.readline()
            if not line:
                break
            if line.strip() == "uciok":
                break

        cpu_count = os.cpu_count() or 1
        threads = max(1, min(cpu_count, 4))
        self._send(f"setoption name Threads value {threads}")
        self._send("setoption name Hash value 128")
        self._send("setoption name UCI_LimitStrength value false")
        self._send("isready")
        while True:
            line = self.process.stdout.readline()
            if not line:
                break
            if line.strip() == "readyok":
                break

    def stop(self) -> None:
        with self.lock:
            if self.process is not None:
                try:
                    self._send("quit")
                except Exception:
                    pass
                self.process.terminate()
                self.process.wait(timeout=2)
                self.process = None

    def _send(self, command: str) -> None:
        if self.process is None or self.process.stdin is None:
            raise RuntimeError("Stockfish process is not running")
        self.process.stdin.write(command + "\n")
        self.process.stdin.flush()

    def search(self, fen: str, difficulty: str = "maximum") -> Dict[str, object]:
        if not self.loaded or self.process is None:
            return {"move": None, "error": "Stockfish 19 binary unavailable", "source": "unavailable"}

        if self.process.poll() is not None:
            self.process = None
            self.start()

        config = DIFFICULTIES.get(difficulty, DIFFICULTIES["maximum"])
        board = chess.Board(fen)
        if board.is_game_over() or board.legal_moves.count() == 0:
            return {
                "move": None,
                "error": "Game is already over",
                "is_game_over": True,
                "result": board.result(),
                "source": "stockfish",
            }

        with self.lock:
            started = time.perf_counter()
            maximum = difficulty == "maximum"
            self._send("setoption name UCI_LimitStrength value " + ("false" if maximum else "true"))
            if maximum:
                self._send("setoption name Skill Level value 20")
            else:
                elo = int(config["elo"])
                self._send(f"setoption name UCI_Elo value {elo}")
                self._send(f"setoption name Skill Level value {int(config['skill'])}")
            self._send("ucinewgame")
            self._send("setoption name Clear Hash")
            self._send(f"position fen {fen}")
            self._send(f"go depth {int(config['depth'])} movetime {int(config['time_ms'])}")

            best_move = None
            reached_depth = 0
            nodes = None
            score = None
            while True:
                line = self.process.stdout.readline()
                if not line:
                    break
                line = line.strip()
                if line.startswith("info ") and " depth " in line:
                    fields = line.split()
                    for index, field in enumerate(fields):
                        if field == "depth" and index + 1 < len(fields):
                            reached_depth = max(reached_depth, int(fields[index + 1]) if fields[index + 1].isdigit() else 0)
                        if field == "nodes" and index + 1 < len(fields):
                            nodes = int(fields[index + 1])
                        if field == "score" and index + 2 < len(fields):
                            if fields[index + 1] == "cp":
                                score = int(fields[index + 2])
                            elif fields[index + 1] == "mate":
                                score = ("mate", int(fields[index + 2]))
                if line.startswith("bestmove"):
                    parts = line.split()
                    if len(parts) >= 2 and parts[1] != "(none)":
                        best_move = parts[1]
                    break

            elapsed_ms = int((time.perf_counter() - started) * 1000)

        if best_move:
            move = chess.Move.from_uci(best_move)
            if move not in board.legal_moves:
                return {"move": None, "error": "Stockfish returned an illegal move", "source": "stockfish"}

        result = {
            "move": best_move,
            "source": "stockfish",
            "style": "maximum" if maximum else difficulty,
            "difficulty": difficulty,
            "confidence": None,
            "evaluation": score,
            "depth": reached_depth,
            "nodes": nodes,
            "time_ms": elapsed_ms,
            "limit_strength": not maximum,
            "skill_level": 20 if maximum else int(config["skill"]),
        }
        self.last_result = result
        return result
