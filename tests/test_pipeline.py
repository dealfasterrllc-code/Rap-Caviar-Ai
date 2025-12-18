import os
from pipeline import input, analysis

def test_prepare_session_creates_dirs(tmp_path):
    session = "testsess"
    uploads = {"vocal": __file__}
    res = input.prepare_session(session, uploads)
    assert "input_dir" in res
    assert os.path.exists(res["input_dir"])


def test_analyze_track_writes_json(tmp_path):
    # create a dummy wav path
    p = tmp_path / "dummy.wav"
    p.write_bytes(b"RIFF")
    res = analysis.analyze_track(str(p))
    assert "tempo_bpm" in res
