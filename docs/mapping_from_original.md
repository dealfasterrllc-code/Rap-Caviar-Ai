# Mapping: scripts/original_god_producer.py → pipeline modules

This document maps major functions and sections from `scripts/original_god_producer.py` to the modular pipeline stubs under `pipeline/`.

Overview:
- input handling -> `pipeline/input.py`
- separation -> `pipeline/separation.py`
- denoise & DSP (HPF/de-ess/etc) -> `pipeline/denoise.py`
- balance & remix -> `pipeline/balance.py`
- analysis (LUFS, tempo, key, hooks) -> `pipeline/analysis.py`
- voice cloning & preservation -> `pipeline/voice_clone.py`
- variant generation -> `pipeline/variants.py`
- mastering -> `pipeline/mastering.py`
- verification & diagnostics -> `pipeline/verification.py`

Major function mappings:

- run_cmd, apt_get_install, ensure_ffmpeg, pip_install -> helpers used by `pipeline/input.py` (environment checks)
- ensure_core_imports, flags, module availability checks -> `pipeline/input.py` / `pipeline/separation.py` for capability gating
- normalize_to_wav -> `pipeline/input.py` (normalization)
- run_demucs -> `pipeline/separation.py` (primary separation method)
- band_energy_ratio, low_freq_energy, choose_vocals_and_instr -> `pipeline/separation.py` (selection heuristics)
- ensure_instrumental_presence -> `pipeline/separation.py` (remediation/fallback)
- denoising logic (noisereduce) -> `pipeline/denoise.py`
- hp_filter_and_de_ess -> `pipeline/denoise.py`
- safe_phrase_tune (pyworld) -> `pipeline/variants.py` (phrase proposals)
- process_vocal_profile -> `pipeline/variants.py` (vocal chain per-variant)
- remix_and_insert_adlibs -> `pipeline/balance.py` (remix, adlibs insertion)
- master_chain -> `pipeline/mastering.py` (final mastering chain)
- compute_verification -> `pipeline/verification.py` (metrics)
- proposal generation, hook detection, tempo/key/onsets -> `pipeline/analysis.py`

Annotation guideline for each pipeline stub:
- Include a header comment linking the original function names
- Provide expected inputs/outputs and produced diagnostic JSON filenames

Suggested diagnostic JSON outputs (per session):
- `selection_diagnostics.json` (separation/selection)
- `balance_diag.json` (mix balancing details)
- `analysis_summary.json` (tempo, key, hook candidates)
- `verification_report.json` (LUFS, instr_presence, SNR)

Session layout produced by worker:
- `{session_id}/input/` — normalized inputs
- `{session_id}/stems/` — separated stems
- `{session_id}/preview/` — per-stage preview WAVs (vocals_preview.wav, inst_preview.wav, variant_X_preview.wav)
- `{session_id}/final/` — final mastered WAV/MP3
- `{session_id}/diagnostics/` — JSON files listed above

Next: add header annotations to each pipeline stub referencing the mapped functions.
