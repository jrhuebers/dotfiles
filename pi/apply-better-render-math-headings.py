#!/usr/bin/env python3
"""Prevent setext headings from consuming pi-better-render display math (0.6.0)."""
import argparse
import os
import shutil
import tempfile
from datetime import datetime
from pathlib import Path

OLD = '\tmarked.use({\n\t\textensions: ['
NEW = '''\tmarked.use({
\t\ttokenizer: {
\t\t\tlheading(src: string) {
\t\t\t\t// Setext headings run before paragraph clipping. Without this guard,
\t\t\t\t// an '=' or '-' line inside display math can consume preceding prose
\t\t\t\t// and the math opener as a heading, bypassing blockMath entirely.
\t\t\t\tconst heading = this.rules.block.lheading.exec(src);
\t\t\t\tif (heading && BLOCK_START.test(heading[0])) return undefined;
\t\t\t\treturn false;
\t\t\t},
\t\t},
\t\textensions: ['''


def transform(source: str) -> str:
    if source.count(NEW) == 1 and source.count(OLD) == 0:
        return source
    if source.count(NEW) != 0 or source.count(OLD) != 1 or 'const BLOCK_START = ' not in source:
        raise ValueError("expected pi-better-render lexer source was not found exactly once")
    return source.replace(OLD, NEW, 1)


def apply(target: Path, backup_root: Path, dry_run: bool = False) -> str:
    source = target.read_text(encoding="utf-8")
    updated = transform(source)
    if updated == source:
        return "Already patched; no changes made."
    if dry_run:
        return "Patch applies cleanly; no files changed."
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    backup = backup_root / f"pi-better-render-math-headings-{stamp}" / target.name
    backup.parent.mkdir(parents=True, exist_ok=False)
    shutil.copy2(target, backup)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w", encoding="utf-8", newline="", dir=target.parent, delete=False
        ) as stream:
            temporary = stream.name
            stream.write(updated)
        os.chmod(temporary, target.stat().st_mode)
        os.replace(temporary, target)
    finally:
        if temporary and os.path.exists(temporary):
            os.unlink(temporary)
    return f"Applied math/heading fix. Original backed up to {backup}"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    default_agent_dir = Path(os.environ.get("PI_CODING_AGENT_DIR", str(Path.home() / ".pi/agent")))
    parser.add_argument("--agent-dir", type=Path, default=default_agent_dir)
    parser.add_argument("--dry-run", action="store_true", help="check without changing files")
    args = parser.parse_args()
    target = args.agent_dir / "npm/node_modules/pi-better-render/src/core/render/lexer.ts"
    try:
        print(apply(target, args.agent_dir / "backups", args.dry_run))
    except (OSError, ValueError) as error:
        parser.error(str(error))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
