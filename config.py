"""Configuration for AI integrations and gating.

Placeholders for API keys and toggles. Never commit secrets to VCS; use
environment variables or secret management.
"""
import os

DEV_MODE = os.environ.get("GOD_PRODUCER_DEV", "1") == "1"

# External service flags
USE_RVC = os.environ.get("USE_RVC", "0") == "1"
USE_MUSICGEN = os.environ.get("USE_MUSICGEN", "0") == "1"
USE_ELEVENLABS = os.environ.get("USE_ELEVENLABS", "0") == "1"
USE_WHISPER = os.environ.get("USE_WHISPER", "0") == "1"

# API keys (read-only access from env)
ELEVENLABS_API_KEY = os.environ.get("ELEVENLABS_API_KEY")
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
RVC_API_KEY = os.environ.get("RVC_API_KEY")

# Paths
WORK_BASE = os.environ.get("GOD_PRODUCER_WORK_BASE", "work")
PREVIEW_DIR = os.environ.get("GOD_PRODUCER_PREVIEW_DIR", "preview")

# Safety checks
def secrets_present():
    return any([ELEVENLABS_API_KEY, OPENAI_API_KEY, RVC_API_KEY])
