# Rap Caviar AI — GOD-PRODUCER Skeleton

This repository contains a safe skeleton for the GOD-PRODUCER pipeline used by Rap Caviar AI.

What was added:
- `pipeline/` module stubs (input, separation, denoise, balance, analysis, voice_clone, variants, mastering, verification)
- `server/god_producer_worker.py` (existing wrapper present; pipeline stubs integrate with it)
- `requirements.txt`, `Dockerfile`, `docker-compose.yml`, `.env.example`
- basic tests and CI workflow

Next steps:
- Implement real DSP/ML logic in `pipeline/` modules
- Add GPU worker image and RVC/Demucs implementations guarded behind feature flags
- Secure `.env` and rotate keys if exposed

Local dev (quick):

```bash
cp .env.example .env
# edit .env to add required keys (do not commit .env)
pip install -r requirements.txt
pytest -q
```

Run a CPU smoke test (creates `uploads/jobs/smoketest1`):

```bash
export PYTHONPATH=.
python3 server/god_producer_worker.py --job smoketest1 --base uploads/jobs/{job}

# Check summary
cat uploads/jobs/smoketest1/diagnostics/run_summary.json
```

API endpoints (server must be running):

- `POST /api/upload` - multipart/form-data upload for audio files (starts worker)
- `GET /api/job/:id/status` - fetch job status JSON
- `GET /preview/{session}/...` - static preview files under `uploads/jobs/{session}`

Notes:
- The pipeline is CPU-safe by default. Set `GOD_PRODUCER_DEV=0` and enable `USE_RVC=1` / `USE_MUSICGEN=1` for GPU adapters (requires GPU workers and proper Docker images).
- Do not commit `.env`; use `.env.example` as template.
