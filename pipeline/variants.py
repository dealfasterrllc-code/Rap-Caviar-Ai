"""Variants generation stubs.

Mapped from: scripts/original_god_producer.py
- process_vocal_profile
- proposal application and variant presets

Functions:
- generate_variants(vocals_path, inst_path, out_dir, variants)

Creates placeholder mixes for each variant so the UI and tests can proceed.
Writes `variants.json` and produces preview WAVs for each variant.
"""
from pathlib import Path
import shutil
import json

DEFAULT_VARIANTS = ["Authentic", "Hybrid", "Polished", "Raw", "Club"]


def generate_variants(vocals_path: str, inst_path: str, out_dir: str, variants=None):
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    if variants is None:
        variants = DEFAULT_VARIANTS
    results = {}
    for v in variants:
        target = out_dir / f"mix_{v}.wav"
        # For smoke tests simply copy vocals_path (real mix logic to be implemented)
        try:
            shutil.copyfile(vocals_path, target)
            results[v] = str(target)
        except Exception:
            results[v] = None
    with open(out_dir / "variants.json", "w") as f:
        json.dump(results, f)
    return results
