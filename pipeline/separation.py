"""Separation wrapper (Demucs) with safe fallbacks.

Mapped from: scripts/original_god_producer.py
- run_demucs
- choose_vocals_and_instr
- band_energy_ratio, low_freq_energy

Implements:
- run_demucs(primary_wav: str, out_parent: str, attempts=2, backoff=2)

Returns dictionary: {"vocals": path or None, "instrumental": path or None, "log": path}
This module writes `selection_diagnostics.json` and provides stem paths.
"""
from pathlib import Path
import subprocess
import time
import json


def run_demucs(primary_wav: str, out_parent: str, attempts: int = 2, backoff: int = 2):
    out_parent = Path(out_parent)
    out_parent.mkdir(parents=True, exist_ok=True)
    log_path = out_parent / "demucs_log.txt"
    for attempt in range(1, attempts + 1):
        try:
            cmd = [
                "python", "-m", "demucs.separate",
                "--two-stems", "vocals",
                "-n", "htdemucs",
                "-o", str(out_parent),
                str(primary_wav)
            ]
            with open(log_path, "a") as logf:
                logf.write(f"Attempt {attempt}: {' '.join(cmd)}\n")
                subprocess.run(cmd, check=True, stdout=logf, stderr=logf)
            break
        except Exception as e:
            with open(log_path, "a") as logf:
                logf.write(f"Demucs attempt {attempt} failed: {e}\n")
            time.sleep(backoff * attempt)
    # best-effort: scan for stems
    # demucs outputs in out_parent/separated/<model>/<file>/...
    vocals = None
    inst = None
    # Try common locations
    sep_dir = out_parent / "separated"
    if sep_dir.exists():
        for p in sep_dir.rglob("*vocals*.wav"):
            vocals = str(p)
        for p in sep_dir.rglob("*no_vocals*.wav"):
            inst = str(p)
    result = {"vocals": vocals, "instrumental": inst, "log": str(log_path)}
    with open(out_parent / "selection_diagnostics.json", "w") as f:
        json.dump(result, f)
    return result
