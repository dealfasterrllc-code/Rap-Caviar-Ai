import os
from pathlib import Path
from pipeline.schema_validator import validate_json


def test_run_summary_schema():
    p = Path('uploads/jobs/smoketest1/diagnostics/run_summary.json')
    assert p.exists(), 'run_summary.json missing'
    ok, err = validate_json(str(p), 'run_summary.schema.json')
    assert ok, f'schema validation failed: {err}'


def test_preview_wavs_exist_and_nonzero():
    preview_dir = Path('uploads/jobs/smoketest1/preview')
    assert preview_dir.exists(), 'preview dir missing'
    wavs = list(preview_dir.rglob('*.wav'))
    assert wavs, 'no wav previews found'
    for w in wavs:
        assert w.stat().st_size > 100, f'preview wav seems too small: {w}'
