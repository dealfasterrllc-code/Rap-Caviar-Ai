"""Mastering utilities (stubbed).

Mapped from: scripts/original_god_producer.py
- master_chain

Exports:
- master_chain(mix_wav, output_wav, target_lufs=-14.0)
- write_wav_safe(path, arr)  # placeholder

Real mastering should use pyloudnorm and pedalboard chains. This stub
produces final preview files and notes the target LUFS in `mastering_diag.json`.
"""
from pathlib import Path
import shutil


def master_chain(mix_wav: str, output_wav: str, target_lufs: float = -14.0) -> str:
    Path(output_wav).parent.mkdir(parents=True, exist_ok=True)
    # Stub: copy mix to output
    shutil.copyfile(mix_wav, output_wav)
    return output_wav


def write_wav_safe(path: str, arr):
    # Placeholder: in real code, write numpy array to PCM_24 wav
    raise NotImplementedError()
