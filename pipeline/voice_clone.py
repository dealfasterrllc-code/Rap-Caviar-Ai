"""Voice cloning adapters: RVC and ElevenLabs (stubs).

Mapped from: scripts/original_god_producer.py
- rvc voice cloning references
- voice_ref handling and consent

Exports:
- run_rvc_conversion(input_vocals, voice_ref, output_path)
- run_elevenlabs_clone(input_audio, output_path)
- choose_best_clone(...)

These are lightweight adapters that log intended behavior; actual heavy
implementations should be added separately and guarded with GPU checks.
They should write `voice_clone_diag.json` describing method and success.
"""
from pathlib import Path
import shutil
import os


def run_rvc_conversion(input_vocals: str, voice_ref: str, output_path: str) -> str:
    """Stubbed RVC conversion: in dev it copies input to output and returns path.

    Real implementation must run RVC inference on GPU and validate output.
    """
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    try:
        shutil.copyfile(input_vocals, output_path)
        return output_path
    except Exception:
        raise


def run_elevenlabs_clone(input_audio: str, output_path: str) -> str:
    """Stubbed ElevenLabs adapter: requires ELEVENLABS_API_KEY env var.
    Real adapter should POST to ElevenLabs API and stream or save audio.
    """
    if not os.environ.get("ELEVENLABS_API_KEY"):
        raise RuntimeError("ELEVENLABS_API_KEY not set")
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(input_audio, output_path)
    return output_path


def choose_best_clone(preferred_method: str, *args, **kwargs) -> str:
    """Select adapter based on availability and preference (stub)."""
    if preferred_method == "rvc":
        return run_rvc_conversion(*args, **kwargs)
    return run_elevenlabs_clone(*args, **kwargs)
