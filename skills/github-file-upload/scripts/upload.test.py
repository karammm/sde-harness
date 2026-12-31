"""Offline self-test: uv run --no-project upload.test.py"""
import json
import tempfile
from pathlib import Path

import upload

PR = "https://github.com/o/r/pull/1"
with tempfile.TemporaryDirectory() as d:
    video, text, big = Path(d, "it's a.mp4"), Path(d, "a.txt"), Path(d, "big.mp4")
    video.write_bytes(b"x")
    text.write_bytes(b"x")
    with big.open("wb") as f:
        f.truncate(11 * 1024 * 1024)
    assert upload.problem(PR, [str(video)]) is None
    for url, files in ((PR, []), (PR, [str(text)]), (PR, [str(big)]), (PR, [d + "/missing.mp4"]),
                       ("https://example.com/o/r/pull/1", [str(video)]), ("", [str(video)])):
        assert upload.problem(url, files), (url, files)
    assert upload.problem("o/r", [str(video)]) is None
    assert upload.pages(PR + "/") == [PR]
    assert upload.same(video.as_uri(), str(video)) and upload.same(text.as_uri(), str(big)) is False
    assert upload.same(Path(d, "gone").as_uri(), str(video)) is None
    compile(upload.DRIVER % json.dumps([PR, [str(video), 'C:\\new "x".mp4']]), "driver", "exec")
print("ok")
