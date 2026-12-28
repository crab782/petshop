#!/usr/bin/env python3
"""Run all tests of one module and write a per-module report.

Usage:
    python scripts/run_module.py analytics
    python scripts/run_module.py bi --marker p1
"""
import argparse
import json
import subprocess
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports" / "modules"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("module", help="module directory name under tests/")
    parser.add_argument("-k", "--keyword", default=None)
    parser.add_argument("-m", "--marker", default=None)
    args = parser.parse_args()

    test_dir = ROOT / "tests" / args.module
    if not test_dir.is_dir():
        print(f"[run_module] module test dir not found: {test_dir}")
        return 2

    REPORTS.mkdir(parents=True, exist_ok=True)
    json_report = REPORTS / f"{args.module}.json"
    cmd = [
        sys.executable, "-m", "pytest", str(test_dir),
        "-q", "-ra",
        f"--junitxml={json_report.with_suffix('.xml')}",
    ]
    if args.keyword:
        cmd += ["-k", args.keyword]
    if args.marker:
        cmd += ["-m", args.marker]

    started = datetime.now(timezone.utc)
    proc = subprocess.run(cmd, cwd=str(ROOT), text=True, capture_output=True)
    finished = datetime.now(timezone.utc)
    output = (proc.stdout or "") + (proc.stderr or "")
    summary_line = ""
    for line in reversed(output.strip().splitlines()):
        if "passed" in line or "failed" in line or "error" in line or "skipped" in line:
            summary_line = line.strip()
            break

    counts = None
    xml_report = json_report.with_suffix(".xml")
    if xml_report.exists():
        try:
            root = ET.parse(xml_report).getroot()
            suites = root.findall("testsuite") or [root]
            counts = {
                "tests": sum(int(s.get("tests", 0)) for s in suites),
                "failures": sum(int(s.get("failures", 0)) for s in suites),
                "errors": sum(int(s.get("errors", 0)) for s in suites),
                "skipped": sum(int(s.get("skipped", 0)) for s in suites),
            }
        except (ET.ParseError, ValueError):
            counts = None

    if not summary_line and counts:
        summary_line = (
            f"{counts['tests']} tests, {counts['failures']} failed, "
            f"{counts['errors']} errors, {counts['skipped']} skipped"
        )

    payload = {
        "module": args.module,
        "command": " ".join(cmd),
        "exit_code": proc.returncode,
        "started_at": started.isoformat(),
        "finished_at": finished.isoformat(),
        "duration_seconds": round((finished - started).total_seconds(), 3),
        "summary": summary_line,
        "counts": counts,
        "output_tail": output.splitlines()[-30:],
    }
    json_report.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(output)
    print(f"[run_module] report: {json_report}")
    return proc.returncode


if __name__ == "__main__":
    raise SystemExit(main())
