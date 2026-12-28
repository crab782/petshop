import pytest

from fixtures.auth import *
from fixtures.users import *
from fixtures.orders import *
from fixtures.database import *


# --- Report collection ---
import json
from datetime import datetime, timezone
from pathlib import Path

_REPORT_RESULTS = []

def pytest_runtest_logreport(report):
    if report.when == "call":
        _REPORT_RESULTS.append({
            "nodeid": report.nodeid,
            "outcome": report.outcome,
            "duration": getattr(report, "duration", 0),
        })

def pytest_sessionfinish(session, exitstatus):
    reports_dir = Path(__file__).resolve().parent / "reports"
    reports_dir.mkdir(exist_ok=True)
    total = len(_REPORT_RESULTS)
    passed = sum(1 for r in _REPORT_RESULTS if r["outcome"] == "passed")
    failed = sum(1 for r in _REPORT_RESULTS if r["outcome"] == "failed")
    skipped = sum(1 for r in _REPORT_RESULTS if r["outcome"] == "skipped")
    summary = {
        "generated_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "total": total,
        "passed": passed,
        "failed": failed,
        "skipped": skipped,
        "not_implemented": 0,
        "exitstatus": exitstatus,
        "results": _REPORT_RESULTS,
    }
    (reports_dir / "latest.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [
        "# Test Report",
        "",
        f"- Total: {total}",
        f"- Passed: {passed}",
        f"- Failed: {failed}",
        f"- Skipped: {skipped}",
        "",
    ]
    (reports_dir / "latest.md").write_text("\n".join(lines), encoding="utf-8")
