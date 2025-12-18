from pathlib import Path
from pipeline.schema_validator import validate_json


def test_analysis_schema():
    p = Path('uploads/jobs/smoketest1/output')
    # analysis_summary.json is written next to preview in pipeline; search
    candidates = list(Path('uploads/jobs/smoketest1').rglob('analysis_summary.json'))
    assert candidates, 'analysis_summary.json not found'
    ok, err = validate_json(str(candidates[0]), 'analysis_summary.schema.json')
    assert ok, f'analysis schema failed: {err}'


def test_verification_schema():
    candidates = list(Path('uploads/jobs/smoketest1').rglob('verification_report.json'))
    assert candidates, 'verification_report.json not found'
    ok, err = validate_json(str(candidates[0]), 'verification_report.schema.json')
    assert ok, f'verification schema failed: {err}'


def test_variants_schema():
    candidates = list(Path('uploads/jobs/smoketest1').rglob('variants.json'))
    assert candidates, 'variants.json not found'
    ok, err = validate_json(str(candidates[0]), 'variants.schema.json')
    assert ok, f'variants schema failed: {err}'
