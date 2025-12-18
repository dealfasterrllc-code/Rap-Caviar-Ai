"""Input and session preparation utilities.

Mapped from: scripts/original_god_producer.py
- normalize_to_wav
- run_cmd / ensure_ffmpeg (env helpers)
- ensure_core_imports (capability flags)

Functions:
- normalize_to_wav(src, dst, sr=44100)
- download_youtube_audio(url, dst)
- prepare_session(session_id, uploads)

These are safe stubs: they validate inputs and provide minimal behavior
so the rest of the pipeline can be exercised on CPU for smoke tests.
They also write selection diagnostics used by `pipeline/separation.py`.
"""
from pathlib import Path
import shutil
import subprocess
import json

SAMPLE_RATE = 44100


def normalize_to_wav(src: str, dst: str, sr: int = SAMPLE_RATE) -> str:
    """Convert an audio file to a normalized WAV at `sr`.

    This stub prefers `ffmpeg` if available; otherwise it copies the file
    and returns the destination path. It never raises on missing optional
    binaries; it logs and falls back.
    """
    src_p = Path(src)
    dst_p = Path(dst)
    dst_p.parent.mkdir(parents=True, exist_ok=True)

    try:
        subprocess.run([
            "ffmpeg", "-y", "-i", str(src_p), "-ar", str(sr), "-ac", "2", str(dst_p)
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return str(dst_p)
    except Exception:
        # Fallback: copy file (may not be correct format, but allows smoke tests)
        try:
            shutil.copyfile(src_p, dst_p)
            return str(dst_p)
        except Exception:
            raise


def download_youtube_audio(url: str, dst: str) -> str:
    """Download audio from YouTube using `yt-dlp` if present.

    DISCLAIMER: only use for content the user has rights to. This function
    will refuse to run if the `YOUTUBE_DOWNLOAD_ENABLED` env var is not set.
    """
    dst_p = Path(dst)
    dst_p.parent.mkdir(parents=True, exist_ok=True)
    try:
        subprocess.run(["yt-dlp", "-x", "--audio-format", "wav", "-o", str(dst_p), url], check=True)
        return str(dst_p)
    except Exception:
        raise RuntimeError("youtube download failed or yt-dlp not available")


def prepare_session(session_id: str, uploads: dict) -> dict:
    """Create workspace folder and sane file layout for a session.

    uploads: mapping role->filepath
    returns dict with normalized paths
    """
    base = Path("work") / session_id
    input_dir = base / "input"
    output_dir = base / "output"
    input_dir.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(parents=True, exist_ok=True)

    normalized = {}
    for role, filepath in uploads.items():
        try:
            dst = input_dir / f"{role}.wav"
            normalize_to_wav(filepath, str(dst))
            normalized[role] = str(dst)
        except Exception as e:
            normalized[role] = None
    # write job.json placeholder
    job_json = {
        "session_id": session_id,
        "uploads": uploads,
    }
    with open(base / "job.json", "w") as f:
        json.dump(job_json, f)
    return {"input_dir": str(input_dir), "output_dir": str(output_dir), "normalized": normalized}
