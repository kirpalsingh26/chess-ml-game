# Model Training Report

## Exported artifact

- Artifact: `chess_fastai_model.pkl`
- Size: approximately 1.8 MB.
- Reload verification: successful with `fastai.tabular.all.load_learner`.
- Reload time: 0.009 seconds in the local environment.
- Target vocabulary: 250 UCI moves in the artifact.

## Training honesty

The repository contains an existing exported learner and a notebook, but the notebook's saved JSON contains no recorded training/validation output. Therefore this report does not invent accuracy, top-3 accuracy, loss, epochs, or LR values.

The notebook now documents its FastAI architecture and limitations. A rerun must be used to record actual metrics. The runtime also does not claim that every UCI move is representable: unknown or absent moves are not mapped and only the top-frequency 250-move vocabulary is used.

## Reloaded inference

The learner is loaded once at startup. Runtime predictions are sorted and filtered through python-chess legal moves. A no-valid-candidate result falls back to the search engine; it never searches the model vocabulary by guessing unknown labels.
