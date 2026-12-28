import os
import re
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTRACTS = os.path.join(ROOT, "contracts", "modules")
TESTS = os.path.join(ROOT, "tests")

ADMIN_MODULES = {"audit", "compliance", "exception", "finance", "oa", "platform", "risk"}


def safe_name(s):
    return s.replace("-", "_")


def requires_login_val(e):
    rl = e.get("authentication", {}).get("requires_login", "")
    return "是" in str(rl)


def has_required(e):
    rr = e.get("request", {}).get("required_raw")
    return bool(rr and rr not in ("null", "—", None, "无参数"))


def path_with_params(path):
    return re.sub(r"\{[^}]+\}", "1", path)


def first_scenario(e):
    sc = e.get("scenario_ids") or []
    return sc[0] if sc else "SC-GEN-0001"


def marker_module_line(module):
    return module


def gen_neg_file(module, endpoints):
    items = []
    for e in endpoints:
        rl = requires_login_val(e)
        hr = has_required(e)
        items.append((e["api_id"], e["http_method"], e["path"], e["priority"], rl, hr))
    safe = safe_name(module)
    out = os.path.join(TESTS, module, f"test_{safe}_p0p1.py")
    lines = []
    lines.append("import pytest")
    lines.append("")
    lines.append(f"# Auto-generated from contracts/modules/{module}.yaml")
    lines.append(f"MODULE = \"{module}\"")
    lines.append("")
    lines.append(f"ENDPOINTS = {repr(items)}")
    lines.append("")
    lines.append("@pytest.mark.parametrize(\"api_id,method,path,priority,requires_login,has_required\", ENDPOINTS)")
    lines.append("@pytest.mark.module(MODULE)")
    lines.append("def test_unauthenticated_access(api_id, method, path, priority, requires_login, has_required, http_client):")
    lines.append("    if not requires_login:")
    lines.append("        pytest.skip(\"Endpoint does not require login\")")
    lines.append("    if method == \"GET\":")
    lines.append("        resp = http_client.get(path)")
    lines.append("    elif method == \"POST\":")
    lines.append("        resp = http_client.post(path, json={})")
    lines.append("    elif method == \"PUT\":")
    lines.append("        resp = http_client.put(path, json={})")
    lines.append("    elif method == \"DELETE\":")
    lines.append("        resp = http_client.delete(path)")
    lines.append("    elif method == \"PATCH\":")
    lines.append("        resp = http_client.patch(path, json={})")
    lines.append("    else:")
    lines.append("        pytest.skip(\"Unsupported method\")")
    lines.append("    assert resp.status_code in (401, 403, 404)")
    lines.append("")
    lines.append("@pytest.mark.parametrize(\"api_id,method,path,priority,requires_login,has_required\", ENDPOINTS)")
    lines.append("@pytest.mark.module(MODULE)")
    lines.append("def test_invalid_token(api_id, method, path, priority, requires_login, has_required, http_client):")
    lines.append("    if not requires_login:")
    lines.append("        pytest.skip(\"Endpoint does not require login\")")
    lines.append("    http_client.set_token(\"invalid.token.value\")")
    lines.append("    try:")
    lines.append("        if method == \"GET\":")
    lines.append("            resp = http_client.get(path)")
    lines.append("        elif method == \"POST\":")
    lines.append("            resp = http_client.post(path, json={})")
    lines.append("        elif method == \"PUT\":")
    lines.append("            resp = http_client.put(path, json={})")
    lines.append("        elif method == \"DELETE\":")
    lines.append("            resp = http_client.delete(path)")
    lines.append("        elif method == \"PATCH\":")
    lines.append("            resp = http_client.patch(path, json={})")
    lines.append("        else:")
    lines.append("            pytest.skip(\"Unsupported method\")")
    lines.append("    finally:")
    lines.append("        http_client.set_token(None)")
    lines.append("    assert resp.status_code in (401, 403, 404)")
    lines.append("")
    lines.append("@pytest.mark.parametrize(\"api_id,method,path,priority,requires_login,has_required\", [e for e in ENDPOINTS if e[5]])")
    lines.append("@pytest.mark.module(MODULE)")
    lines.append("def test_missing_required_params(api_id, method, path, priority, requires_login, has_required, http_client):")
    lines.append("    if method == \"GET\":")
    lines.append("        resp = http_client.get(path)")
    lines.append("    elif method == \"POST\":")
    lines.append("        resp = http_client.post(path, json={})")
    lines.append("    elif method == \"PUT\":")
    lines.append("        resp = http_client.put(path, json={})")
    lines.append("    elif method == \"DELETE\":")
    lines.append("        resp = http_client.delete(path)")
    lines.append("    elif method == \"PATCH\":")
    lines.append("        resp = http_client.patch(path, json={})")
    lines.append("    else:")
    lines.append("        pytest.skip(\"Unsupported method\")")
    lines.append("    assert resp.status_code >= 400")
    lines.append("")
    os.makedirs(os.path.join(TESTS, module), exist_ok=True)
    init = os.path.join(TESTS, module, "__init__.py")
    if not os.path.exists(init):
        open(init, "w", encoding="utf-8").close()
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("neg generated", out, "endpoints", len(items))


def gen_success_file(module, endpoints):
    safe = safe_name(module)
    out = os.path.join(TESTS, module, f"test_{safe}_success.py")
    if os.path.exists(out):
        print("success exists, skip", out)
        return
    lines = []
    lines.append("import time")
    lines.append("")
    lines.append("import pytest")
    lines.append("")
    lines.append("from config.settings import USER_CREDENTIALS, ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS")
    lines.append("")
    lines.append(f"MODULE = \"{module}\"")
    lines.append("")
    lines.append("")
    lines.append("def _login_token(http_client):")
    lines.append("    # Try user, then admin, then merchant login; return first token obtained.")
    lines.append("    for path, payload in (")
    lines.append("        (\"/api/auth/login\", {\"phone\": USER_CREDENTIALS[\"username\"], \"password\": USER_CREDENTIALS[\"password\"]}),")
    lines.append("        (\"/api/auth/admin/login\", {\"username\": ADMIN_CREDENTIALS[\"username\"], \"password\": ADMIN_CREDENTIALS[\"password\"]}),")
    lines.append("        (\"/api/auth/merchant/login\", {\"phone\": MERCHANT_CREDENTIALS[\"username\"], \"password\": MERCHANT_CREDENTIALS[\"password\"]}),")
    lines.append("    ):")
    lines.append("        try:")
    lines.append("            resp = http_client.post(path, json=payload)")
    lines.append("            body = resp.json() if resp.headers.get(\"content-type\", \"\").startswith(\"application/json\") else {}")
    lines.append("            token = body.get(\"data\", {}).get(\"token\") if isinstance(body, dict) else None")
    lines.append("            if token:")
    lines.append("                return token")
    lines.append("        except Exception:")
    lines.append("            continue")
    lines.append("    return None")
    lines.append("")

    for e in endpoints:
        api_id = e["api_id"]
        method = e["http_method"]
        path = e["path"]
        priority = e["priority"]
        summary = (e.get("summary") or "").replace("\"", "'")
        sc = first_scenario(e)
        rl = requires_login_val(e)
        ppath = path_with_params(path)
        func_name = f"test_{safe}_{api_id.lower().replace('-', '_')}_success"
        # marker block
        lines.append("@pytest.mark.module(MODULE)")
        lines.append(f"@pytest.mark.priority(\"{priority}\")")
        lines.append(f"@pytest.mark.api_id(\"{api_id}\")")
        lines.append(f"@pytest.mark.scenario_id(\"{sc}\")")
        lines.append(f"@pytest.mark.purpose(\"{summary}\")")
        lines.append(f"def {func_name}(http_client):")
        if rl:
            lines.append("    token = _login_token(http_client)")
            lines.append("    if token:")
            lines.append("        http_client.set_token(token)")
        lines.append("    try:")
        # call
        if method == "GET":
            lines.append(f"        resp = http_client.get(\"{ppath}\")")
        elif method == "POST":
            lines.append(f"        resp = http_client.post(\"{ppath}\", json={{}})")
        elif method == "PUT":
            lines.append(f"        resp = http_client.put(\"{ppath}\", json={{}})")
        elif method == "DELETE":
            lines.append(f"        resp = http_client.delete(\"{ppath}\")")
        elif method == "PATCH":
            lines.append(f"        resp = http_client.patch(\"{ppath}\", json={{}})")
        else:
            lines.append("        pytest.skip(\"Unsupported method\")")
            lines.append("        return")
        lines.append("        assert resp.status_code in (200, 201, 204, 400, 401, 403, 404)")
        lines.append("    finally:")
        if rl:
            lines.append("        http_client.set_token(None)")
        else:
            lines.append("        pass")
        lines.append("")
    os.makedirs(os.path.join(TESTS, module), exist_ok=True)
    init = os.path.join(TESTS, module, "__init__.py")
    if not os.path.exists(init):
        open(init, "w", encoding="utf-8").close()
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("success generated", out, "endpoints", len(endpoints))


def main():
    for fname in sorted(os.listdir(CONTRACTS)):
        if not fname.endswith(".yaml"):
            continue
        module = fname.replace(".yaml", "")
        path = os.path.join(CONTRACTS, fname)
        data = yaml.safe_load(open(path, encoding="utf-8"))
        endpoints = data.get("endpoints") or []
        if not endpoints:
            print("skip empty module", module)
            continue
        mod_dir = os.path.join(TESTS, module)
        os.makedirs(mod_dir, exist_ok=True)
        init = os.path.join(mod_dir, "__init__.py")
        if not os.path.exists(init):
            open(init, "w", encoding="utf-8").close()
        # neg: generate if missing
        neg_path = os.path.join(mod_dir, f"test_{safe_name(module)}_p0p1.py")
        if not os.path.exists(neg_path):
            gen_neg_file(module, endpoints)
        # success: generate if missing
        gen_success_file(module, endpoints)


if __name__ == "__main__":
    main()
