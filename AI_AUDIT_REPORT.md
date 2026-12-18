# CHECKMATE AI Dataset Audit

## Dataset A

- Location: `chess AI model/dataset_a/Data/CSV_MORPHY`, `CSV_FISCHER`, and `CSV_CAPABLANCA`
- Counts: 212 Morphy, 659 Fischer, and 473 Capablanca CSV files.
- Each CSV has 192 feature columns plus `good_move`: 64 piece-state columns, 64 `from_*` squares, 64 `to_*` squares, and a boolean target.
- The files contain winner-conditioned candidate move labels, not raw PGN move sequences. They are sufficient for separate binary move-quality classifiers, but do not preserve complete game metadata in every file.
- The current persona classifiers are experimental: they provide a move-quality probability and documented style scoring, not verified authentic grandmaster imitation.

## Dataset B

- `dataset_b/a.tsv` through `e.tsv` contain ECO code, opening name, and PGN move text.
- The runtime parses every TSV, replaying each PGN line with `python-chess`, and indexes normalized EPD positions to legal next moves.
- This is the authoritative opening-book source. The cache is `ai_engine/models/openings_cache.pkl`.

## Dataset C

- `dataset_c/games.csv` contains 7.3 MB of Lichess game records.
- Relevant columns include `moves`, `winner`, ratings, turns, opening ECO/name, and status.
- The source is suitable for move-position extraction and empirical opening evaluation, but the supplied notebook only uses a limited subset and is primarily EDA.

## Dataset D

- `dataset_d/chess_games.csv` contains 7.3 MB and overlaps dataset C structurally.
- It adds opening short name, response, and variation fields.
- It is suitable for opening and outcome priors, but is not itself a move-level PGN target corpus.

## Unified training status

- `fastai_chess_model.ipynb` exports `chess_fastai_model.pkl` and reloads it successfully.
- The runtime loads the learner once and filters probability ranks against `board.legal_moves`.
- Dataset A style rows are style-conditioned only for the available extracted candidates.
- Dataset C/D are not merged with game-level group IDs in the historical training artifact; the current notebook must be rerun before claims of group-aware validation metrics can be made.
