import chess
from fastapi.testclient import TestClient

from ai_engine.server import app


client = TestClient(app)


def test_health_reports_real_model_state():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["engine_ready"] is True
    assert isinstance(data["model_loaded"], bool)


def test_status_and_styles():
    assert client.get("/api/ai/status").status_code == 200
    styles = client.get("/api/ai/styles").json()["styles"]
    assert {item["name"] for item in styles} == {"Standard", "Morphy", "Fischer", "Capablanca"}


def test_valid_move_is_legal():
    response = client.post("/api/ai/move", json={"fen": chess.STARTING_FEN, "persona": "balanced"})
    assert response.status_code == 200
    move = chess.Move.from_uci(response.json()["move"])
    assert move in chess.Board().legal_moves


def test_invalid_fen():
    response = client.post("/api/ai/move", json={"fen": "not-a-fen"})
    assert response.status_code == 400


def test_invalid_style():
    response = client.post("/api/ai/move", json={"fen": chess.STARTING_FEN, "persona": "invented"})
    assert response.status_code == 400


def test_terminal_position():
    board = chess.Board()
    board.set_fen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")
    response = client.post("/api/ai/move", json={"fen": board.fen(), "persona": "balanced"})
    assert response.status_code == 200
    assert response.json()["is_game_over"] is True


def test_analyze():
    response = client.post("/api/ai/analyze", json={"fen": chess.STARTING_FEN})
    assert response.status_code == 200
    data = response.json()
    assert data["legal_move_count"] == 20


def test_status_reports_stockfish_19():
    data = client.get("/api/ai/status").json()
    assert data["stockfish_loaded"] is True
    assert data["stockfish_version"] == "19"


def test_maximum_move_uses_stockfish():
    response = client.post("/api/ai/move", json={
        "fen": chess.STARTING_FEN,
        "difficulty": "maximum",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["source"] == "stockfish"
    assert data["skill_level"] == 20
    assert data["limit_strength"] is False
    assert chess.Move.from_uci(data["move"]) in chess.Board().legal_moves
