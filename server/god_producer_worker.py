#!/usr/bin/env python3
"""CPU-safe GOD-PRODUCER worker orchestration.

This worker uses the modular `pipeline` stubs to run a safe end-to-end
smoke test for a given session/job id. It writes diagnostics and preview
artifacts into the session folder under `uploads/jobs/{job}`.

It purposely avoids executing heavy GPU jobs and respects `config.DEV_MODE`.
"""
import argparse
import json
import os
import sys
import time
from pathlib import Path

from pipeline import input as pi
from pipeline import separation as ps
from pipeline import denoise as pd
from pipeline import balance as pb
from pipeline import analysis as pa
from pipeline import voice_clone as pvc
from pipeline import variants as pv
from pipeline import mastering as pm
from pipeline import verification as pvf
import config


def run_job(job_base: str) -> dict:
    """Run a CPU-safe pipeline for job_base (folder path). Returns a summary dict."""
    base = Path(job_base)
    if not base.exists():
        raise RuntimeError(f"Job base not found: {job_base}")

    # Read job.json if present
    job_json_path = base / 'job.json'
    job_meta = {}
    if job_json_path.exists():
        job_meta = json.loads(job_json_path.read_text())

    session_id = job_meta.get('session_id', base.name)
    uploads = job_meta.get('uploads', {})

    # Prepare session (normalization)
    prep = pi.prepare_session(session_id, uploads)
    input_dir = Path(prep['input_dir'])
    output_dir = Path(prep['output_dir'])
    diagnostics_dir = base / 'diagnostics'
    diagnostics_dir.mkdir(parents=True, exist_ok=True)

    summary = {'session_id': session_id, 'stages': {}, 'start_ts': int(time.time())}

    # Separation (Demucs) - best-effort
    sep_out = base / 'stems'
    sep_out.mkdir(parents=True, exist_ok=True)
    primary = prep['normalized'].get('primary') or list(prep['normalized'].values())[0]
    sep_result = ps.run_demucs(primary, str(sep_out))
    summary['stages']['separation'] = sep_result

    # Choose stems (fallback to normalized inputs handled by run_demucs stub)
    vocals = sep_result.get('vocals') or primary
    inst = sep_result.get('instrumental') or prep['normalized'].get('instrumental') or primary

    # Denoise vocals
    denoised = base / 'preview' / 'vocals_denoised.wav'
    denoised.parent.mkdir(parents=True, exist_ok=True)
    denoised_path = pd.denoise_vocals(vocals, str(denoised))
    summary['stages']['denoise'] = {'vocals_denoised': denoised_path}

    # Analysis
    analysis = pa.analyze_track(str(denoised_path))
    summary['stages']['analysis'] = analysis

    # Balance (create a preview mix)
    balanced_voc = pb.auto_balance_vocals(str(denoised_path), str(inst), str(base / 'preview'))
    summary['stages']['balance'] = {'balanced_vocals': balanced_voc}

    # Voice clone (stub) — only if voice_ref present and DEV_MODE off gating
    vc_path = None
    voice_ref = prep['normalized'].get('voice_ref')
    if voice_ref and (config.USE_RVC or config.USE_ELEVENLABS):
        try:
            vc_out = base / 'preview' / 'voice_clone_preview.wav'
            vc_path = pvc.choose_best_clone('rvc' if config.USE_RVC else 'elevenlabs', str(denoised_path), str(voice_ref), str(vc_out))
            summary['stages']['voice_clone'] = {'path': vc_path}
        except Exception as e:
            summary['stages']['voice_clone'] = {'error': str(e)}

    # Variants
    variants = pv.generate_variants(str(denoised_path), str(inst), str(base / 'variants'))
    summary['stages']['variants'] = variants

    # Master one representative variant for verification
    rep = next(iter(variants.values())) if variants else None
    final_out = None
    if rep:
        final_out = pm.master_chain(rep, str(base / 'final' / 'final_master.wav'))
        summary['stages']['mastering'] = {'final_master': str(final_out)}

    # Verification
    if final_out:
        ver = pvf.compute_verification(str(final_out), str(denoised_path))
        summary['stages']['verification'] = ver

    summary['end_ts'] = int(time.time())
    # write summary
    with open(diagnostics_dir / 'run_summary.json', 'w') as fh:
        json.dump(summary, fh, indent=2)
    return summary


def main():
    parser = argparse.ArgumentParser(description='GOD-PRODUCER Worker')
    parser.add_argument('--job', required=True, help='Job ID')
    parser.add_argument('--base', default='uploads/jobs/{job}', help='Job base template')
    args = parser.parse_args()

    job_id = args.job
    job_base = args.base.format(job=job_id)
    job_json_path = Path(job_base) / 'job.json'

    # Update job status to running
    if job_json_path.exists():
        job_data = json.loads(job_json_path.read_text())
        job_data['status'] = 'running'
        job_data['spawned_at'] = int(time.time())
        job_json_path.write_text(json.dumps(job_data))

    try:
        summary = run_job(job_base)
        if job_json_path.exists():
            job_data = json.loads(job_json_path.read_text())
            job_data['status'] = 'completed'
            job_data['finished_at'] = int(time.time())
            job_data['exitcode'] = 0
            job_json_path.write_text(json.dumps(job_data))
        print(f"Job {job_id} completed successfully.")
    except Exception as e:
        print(f"Job {job_id} failed: {e}", file=sys.stderr)
        if job_json_path.exists():
            job_data = json.loads(job_json_path.read_text())
            job_data['status'] = 'failed'
            job_data['finished_at'] = int(time.time())
            job_data['exitcode'] = 1
            job_json_path.write_text(json.dumps(job_data))


if __name__ == '__main__':
    main()