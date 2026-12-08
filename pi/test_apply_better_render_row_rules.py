import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("apply-better-render-row-rules.py")
spec = importlib.util.spec_from_file_location("better_render_patch", SCRIPT)
patch = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(patch)


class BetterRenderRowRulesTests(unittest.TestCase):
    def test_transforms_expected_loop(self):
        self.assertEqual(patch.transform(patch.OLD), patch.NEW)

    def test_is_idempotent(self):
        self.assertEqual(patch.transform(patch.NEW), patch.NEW)

    def test_refuses_unrecognized_source(self):
        with self.assertRaises(ValueError):
            patch.transform("different upstream implementation")

    def test_dry_run_does_not_write(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            target = root / "table.ts"
            target.write_text(patch.OLD, encoding="utf-8")
            result = patch.apply(target, root / "backups", dry_run=True)
            self.assertIn("no files changed", result)
            self.assertEqual(target.read_text(encoding="utf-8"), patch.OLD)
            self.assertFalse((root / "backups").exists())

    def test_apply_backs_up_original_and_patches(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            target = root / "table.ts"
            target.write_text(patch.OLD, encoding="utf-8")
            result = patch.apply(target, root / "backups")
            self.assertIn("Original backed up", result)
            self.assertEqual(target.read_text(encoding="utf-8"), patch.NEW)
            backups = list((root / "backups").glob("*/table.ts"))
            self.assertEqual(len(backups), 1)
            self.assertEqual(backups[0].read_text(encoding="utf-8"), patch.OLD)


if __name__ == "__main__":
    unittest.main()
