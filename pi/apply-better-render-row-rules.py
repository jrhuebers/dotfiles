#!/usr/bin/env python3
"""Add visible horizontal separators between pi-better-render data rows."""
import argparse
import os
import shutil
import tempfile
from datetime import datetime
from pathlib import Path
from typing import Optional

OLD = '''\tconst lines = [rule("╭", "┬", "╮"), ...renderRow(header, true), rule("├", "┼", "┤")];
\tfor (const row of rows) lines.push(...renderRow(row, false));
\tlines.push(rule("╰", "┴", "╯"));
'''
NEW = '''\tconst lines = [rule("╭", "┬", "╮"), ...renderRow(header, true), rule("├", "┼", "┤")];
\tfor (let i = 0; i < rows.length; i++) {
\t\tlines.push(...renderRow(rows[i]!, false));
\t\tif (i < rows.length - 1) lines.push(rule("├", "┼", "┤"));
\t}
\tlines.push(rule("╰", "┴", "╯"));
'''


def transform(source: str) -> str:
    if source.count(NEW) == 1 and source.count(OLD) == 0:
        return source
    if source.count(OLD) != 1:
        raise ValueError("expected pi-better-render table renderer source was not found exactly once")
    return source.replace(OLD, NEW, 1)


def apply(target: Path, backup_root: Path, dry_run: bool = False) -> str:
    source = target.read_text(encoding="utf-8")
    updated = transform(source)
    if updated == source:
        return "Already patched; no changes made."
    if dry_run:
        return "Patch applies cleanly; no files changed."

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup_dir = backup_root / f"pi-better-render-row-rules-{stamp}"
    backup_dir.mkdir(parents=True, exist_ok=False)
    shutil.copy2(target, backup_dir / target.name)

    temporary: Optional[str] = None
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
    return f"Applied row separators. Original backed up to {backup_dir / target.name}"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    default_agent_dir = Path(os.environ.get("PI_CODING_AGENT_DIR", str(Path.home() / ".pi/agent")))
    parser.add_argument("--agent-dir", type=Path, default=default_agent_dir)
    parser.add_argument(
        "--dry-run", action="store_true", help="check whether the patch applies without changing files"
    )
    args = parser.parse_args()

    target = args.agent_dir / "npm/node_modules/pi-better-render/src/core/render/table.ts"
    if not target.is_file():
        parser.error(f"pi-better-render table renderer not found: {target}; install npm:pi-better-render first")
    try:
        print(apply(target, args.agent_dir / "backups", args.dry_run))
    except (OSError, ValueError) as error:
        parser.error(str(error))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
