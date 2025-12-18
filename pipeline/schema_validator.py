"""Utilities to validate JSON diagnostics against simple schemas."""
from pathlib import Path
import json
from jsonschema import validate, ValidationError

SCHEMA_DIR = Path(__file__).resolve().parent.parent / 'schemas'


def validate_json(path: str, schema_filename: str):
    p = Path(path)
    if not p.exists():
        raise FileNotFoundError(f"File not found: {path}")
    schema_path = SCHEMA_DIR / schema_filename
    if not schema_path.exists():
        raise FileNotFoundError(f"Schema not found: {schema_path}")
    data = json.loads(p.read_text())
    schema = json.loads(schema_path.read_text())
    try:
        validate(instance=data, schema=schema)
        return True, None
    except ValidationError as e:
        return False, str(e)
