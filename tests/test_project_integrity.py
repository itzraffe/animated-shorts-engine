"""Offline integrity tests for the public tree; no renderer required."""
from pathlib import Path
import json
import struct
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ProjectIntegrityTests(unittest.TestCase):
    def test_glb_headers_and_lengths(self):
        assets = sorted((ROOT / "assets").glob("*.glb")) if (ROOT / "assets").is_dir() else []
        if not assets:
            self.skipTest("character GLB assets are not in the public repository (licence pending)")
        for path in assets:
            data = path.read_bytes()
            self.assertGreaterEqual(len(data), 20, path.name)
            magic, version, declared = struct.unpack_from("<4sII", data)
            self.assertEqual(magic, b"glTF", path.name)
            self.assertEqual(version, 2, path.name)
            self.assertEqual(declared, len(data), path.name)

    def test_framing_report_is_valid_and_finite(self):
        report = json.loads((ROOT / "engine/tomorrow-door-v3/framing_check.json").read_text())
        self.assertEqual(report["frames"], 300)
        self.assertEqual(report["nonFinite"], 0)
        self.assertEqual(report["wholeBodyOutsideFraming"], 0)

    def test_three_runtime_sources_exist(self):
        for name in ("world.mjs", "staging.mjs", "export.mjs", "render.py"):
            self.assertTrue((ROOT / "engine/tomorrow-door-v3" / name).is_file())

if __name__ == "__main__":
    unittest.main()
