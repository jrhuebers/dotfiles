import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("apply-better-render-math-headings.py")
spec = importlib.util.spec_from_file_location("math_heading_patch", SCRIPT)
patch = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(patch)
SOURCE = "const BLOCK_START = /test/;\n" + patch.OLD


class MathHeadingsPatchTests(unittest.TestCase):
    def test_transform_and_idempotence(self):
        updated = patch.transform(SOURCE)
        self.assertIn(patch.NEW, updated)
        self.assertEqual(patch.transform(updated), updated)

    def test_refuse_unrecognized_duplicate_or_mixed_source(self):
        for source in ["new upstream", patch.OLD, SOURCE + patch.OLD, SOURCE + patch.NEW]:
            with self.subTest(source=source), self.assertRaises(ValueError):
                patch.transform(source)

    def test_dry_run_apply_backup_and_repeat(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            target = root / "lexer.ts"
            target.write_text(SOURCE, encoding="utf-8")
            target.chmod(0o640)
            patch.apply(target, root / "backups", dry_run=True)
            self.assertEqual(target.read_text(encoding="utf-8"), SOURCE)
            self.assertFalse((root / "backups").exists())
            patch.apply(target, root / "backups")
            self.assertEqual(target.read_text(encoding="utf-8"), patch.transform(SOURCE))
            self.assertEqual(target.stat().st_mode & 0o777, 0o640)
            backups = list((root / "backups").glob("*/lexer.ts"))
            self.assertEqual(len(backups), 1)
            self.assertEqual(backups[0].read_text(encoding="utf-8"), SOURCE)
            self.assertIn("Already patched", patch.apply(target, root / "backups"))
            self.assertEqual(len(list((root / "backups").glob("*/lexer.ts"))), 1)


if __name__ == "__main__":
    unittest.main()
