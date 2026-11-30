"""Subprocess Python code runner for data analysis and plotting."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path
from typing import Any


def run_python(code: str, working_dir: str | Path = "data/exports", timeout: int = 30) -> dict[str, Any]:
    """Execute Python code in a subprocess with a timeout."""
    cwd = Path(working_dir)
    cwd.mkdir(parents=True, exist_ok=True)
    proc = subprocess.run(
        [sys.executable, "-c", code],
        cwd=str(cwd),
        capture_output=True,
        text=True,
        timeout=timeout,
    )
    return {
        "returncode": proc.returncode,
        "stdout": proc.stdout[:10000],
        "stderr": proc.stderr[:5000],
    }
