"""
ai_engine/train_personas.py — Offline Training for Grandmaster Personas (Dataset A)

Trains move selection classifiers for Paul Morphy, Bobby Fischer, and Jose Raul Capablanca
from the game CSVs in dataset_a. Saves models to ai_engine/models/*.joblib.
"""

import os
import glob
import joblib
import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_A_DIR = os.path.join(BASE_DIR, "chess AI model", "dataset_a", "Data")
MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")

PIECE_MAP = {
    "None": 0, "P": 1, "N": 2, "B": 3, "R": 4, "Q": 5, "K": 6,
    "p": -1, "n": -2, "b": -3, "r": -4, "q": -5, "k": -6, "": 0
}

SQUARE_COLS = [
    f"{f}{r}" for r in "12345678" for f in "abcdefgh"
]
FROM_COLS = [f"from_{sq}" for sq in SQUARE_COLS]
TO_COLS = [f"to_{sq}" for sq in SQUARE_COLS]


def train_persona(gm_name: str, csv_folder: str, max_files: int = 60):
    print(f"[*] Training persona: {gm_name} from {csv_folder}...")
    files = glob.glob(os.path.join(DATASET_A_DIR, csv_folder, "*.csv"))
    if not files:
        print(f"[-] No files found for {gm_name} in {csv_folder}")
        return

    np.random.seed(42)
    selected_files = list(np.random.choice(files, size=min(len(files), max_files), replace=False))

    dfs = []
    for f in selected_files:
        try:
            sub = pd.read_csv(f, keep_default_na=False)
            good = sub[sub["good_move"].isin([True, "True", 1, "1"])]
            bad = sub[sub["good_move"].isin([False, "False", 0, "0"])]
            if len(good) > 0 and len(bad) > 0:
                # Sample 4x negative moves for balanced learning
                sample_bad = bad.sample(n=min(len(bad), len(good) * 4), random_state=42)
                dfs.append(pd.concat([good, sample_bad]))
        except Exception:
            continue

    if not dfs:
        print(f"[-] No valid rows loaded for {gm_name}")
        return

    combined = pd.concat(dfs, ignore_index=True)
    print(f"    Loaded {len(combined)} move evaluation samples from {len(dfs)} games.")

    # Feature extraction matching dataset_a structure:
    # 64 board squares + 64 from-squares + 64 to-squares = 192 features
    board_mat = combined[SQUARE_COLS].map(lambda x: PIECE_MAP.get(str(x), 0)).values.astype(np.float32)
    from_mat = combined[FROM_COLS].values.astype(np.float32)
    to_mat = combined[TO_COLS].values.astype(np.float32)

    X = np.hstack([board_mat, from_mat, to_mat])
    y = combined["good_move"].astype(bool).astype(int).values

    # Clean NaNs if any
    X = np.nan_to_num(X, nan=0.0)

    clf = LogisticRegression(max_iter=300, C=1.0, solver="lbfgs")
    clf.fit(X, y)
    accuracy = clf.score(X, y)
    print(f"    [+] {gm_name} trained successfully. Accuracy: {accuracy*100:.2f}%")

    out_path = os.path.join(MODELS_DIR, f"{gm_name.lower()}_model.joblib")
    os.makedirs(MODELS_DIR, exist_ok=True)
    joblib.dump(clf, out_path)
    print(f"    Saved model to {out_path}\n")


def main():
    os.makedirs(MODELS_DIR, exist_ok=True)
    train_persona("morphy", "CSV_MORPHY", max_files=80)
    train_persona("fischer", "CSV_FISCHER", max_files=80)
    train_persona("capablanca", "CSV_CAPABLANCA", max_files=80)
    print("[✔] All Grandmaster persona models successfully trained and serialized.")


if __name__ == "__main__":
    main()
