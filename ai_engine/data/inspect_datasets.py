import glob
import os
from typing import Dict, Iterable, List


def discover_datasets(root: str) -> Dict[str, List[str]]:
    root = os.path.abspath(root)
    return {
        "dataset_a": sorted(glob.glob(os.path.join(root, "dataset_a", "Data", "*", "*.csv"))),
        "dataset_b": sorted(glob.glob(os.path.join(root, "dataset_b", "*.tsv"))),
        "dataset_c": sorted(glob.glob(os.path.join(root, "dataset_c", "*.csv"))),
        "dataset_d": sorted(glob.glob(os.path.join(root, "dataset_d", "*.csv"))),
    }
