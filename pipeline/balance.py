"""Balancing utilities and iterative midrange LUFS balancer stub.

Mapped from: scripts/original_god_producer.py
- remix_and_insert_adlibs
- master_chain (partial preview balancing behaviors)

Exports:
- compute_lufs_band(path, low_hz=300, high_hz=3000)
- auto_balance_vocals(vocals_path, inst_path, out_dir, max_iters=4)

These stubs produce a `balance_diag.json` with simulated values for smoke testing.
They also emit preview mixes used by the worker for fast feedback.
"""
from pathlib import Path
import json


def compute_lufs_band(path: str, low_hz: int = 300, high_hz: int = 3000) -> float:
    # Stub: return a fake LUFS value for smoke tests
    return -12.0


def auto_balance_vocals(vocals_path: str, inst_path: str, out_dir: str, max_iters: int = 4):
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    iterations = []
    for i in range(max_iters):
        iterations.append({
            "iter": i,
            "voc_mid_lufs": -12.0 + i * 0.4,
            "mix_mid_lufs": -13.0 + i * 0.2,
            "diff_db": ( -12.0 + i * 0.4) - (-13.0 + i * 0.2),
            "action": "simulated"
        })
    diag = {"iterations": iterations, "final_diff_db": iterations[-1]["diff_db"], "actions": ["simulated_action"]}
    with open(out_dir / "balance_diag.json", "w") as f:
        json.dump(diag, f)
    # Return path to balanced vocal (stub uses input path)
    return vocals_path
