# AI Architecture Summary

## Runtime

1. FastAPI loads `UnifiedChessEngine` once at process startup.
2. The engine initializes dataset B as an ECO opening lookup.
3. It loads the exported FastAI learner once from `chess_fastai_model.pkl`.
4. For non-terminal positions, it checks opening theory, then ranks FastAI model probabilities.
5. Every candidate is checked against `board.legal_moves`.
6. If no model candidate is valid, the alpha-beta/evaluator fallback returns a legal move.

## Style modes

- `Standard`: balanced model and evaluator.
- `Morphy`, `Fischer`, `Capablanca`: separate historical Dataset A assets plus documented heuristic scoring. These are experimental rather than verified persona copies.

## Artifacts

- `chess_fastai_model.pkl`: trusted-source FastAI learner.
- `ai_engine/models/*.joblib`: persona binary classifiers.
- `ai_engine/models/openings_cache.pkl`: opening-book cache.
- Dataset B TSV files remain the source of truth for the opening book.
