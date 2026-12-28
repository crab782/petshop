import glob
import os
import yaml
import pytest

CONTRACTS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "contracts", "modules")


@pytest.mark.contract
def test_contract_files_parse():
    files = sorted(glob.glob(os.path.join(CONTRACTS_DIR, "*.yaml")))
    assert files, "No contract files found"
    ids = []
    for path in files:
        with open(path, encoding="utf-8") as f:
            data = yaml.safe_load(f)
        for endpoint in data.get("endpoints", []) or []:
            ids.append(endpoint["api_id"])
    assert len(ids) == len(set(ids)), "Duplicate API ID found"


@pytest.mark.smoke
def test_base_url_reachable(http_client):
    resp = http_client.get("/")
    assert resp.status_code in (200, 301, 302, 401, 403, 404)
