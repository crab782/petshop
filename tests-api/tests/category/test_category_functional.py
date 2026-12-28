"""Category 模块功能测试（跨接口业务行为）。

说明：
- AdminCategoryController（/api/admin/categories）是真实数据库实现，功能测试覆盖真实 CRUD 链路、过滤、树结构和校验。
- 其余 category 子模块（准入规则、操作日志、服务类目/模板）多数 Service 为 stub，且受
  @RequirePermission 保护，当前管理员/商家 JWT 会被 PermissionAspect 拒绝。功能测试只断言
  可观测行为（统一信封、权限守卫、公开接口返回结构），不臆断未实现的业务数据。
"""
from __future__ import annotations

import uuid

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS

MODULE = "category"


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert isinstance(body.get("message"), str)
    assert "data" in body
    return body


@pytest.fixture(scope="module")
def admin_client(http_client):
    resp = http_client.post(
        "/api/auth/admin/login",
        json={"username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"]},
    )
    token = (_json(resp).get("data") or {}).get("token")
    assert token, "无法获取管理员 token"
    http_client.set_token(token)
    yield http_client
    http_client.set_token(None)


@pytest.fixture()
def temp_category(admin_client):
    """创建一个临时平台分类，测试结束后清理。"""
    code = f"FUNC{uuid.uuid4().hex[:10]}"
    resp = admin_client.post(
        "/api/admin/categories",
        json={"name": "功能测试分类", "code": code, "level": 1, "sortOrder": 1, "enabled": True},
    )
    body = _envelope(resp)
    data = body["data"]
    assert data and data.get("id") is not None, f"创建分类失败: {body}"
    cid = data["id"]
    yield {"id": cid, "code": code, "name": data["name"]}
    # 清理：若未删除则尝试删除，忽略失败
    admin_client.delete(f"/api/admin/categories/{cid}")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_category_crud_lifecycle_persists(admin_client, temp_category):
    """分类创建后可查、可改、可切状态、可删；删除后不再出现在列表。"""
    cid = temp_category["id"]

    # 创建后出现在列表与树中
    listed = _envelope(admin_client.get("/api/admin/categories"))["data"]
    assert any(item["id"] == cid for item in listed), "创建后列表未包含新分类"
    tree = _envelope(admin_client.get("/api/admin/categories/tree"))["data"]
    assert any(node["id"] == cid for node in tree), "创建后树根未包含新分类"

    # 更新
    updated = _envelope(admin_client.put(f"/api/admin/categories/{cid}", json={"name": "功能测试分类-更新"}))
    assert updated["data"]["name"] == "功能测试分类-更新"

    # 特殊规则
    ruled = _envelope(admin_client.put(f"/api/admin/categories/{cid}/rules", json={"specialRules": "rule-func"}))
    assert ruled["data"]["specialRules"] == "rule-func"

    # 批量排序
    sorted_body = _envelope(
        admin_client.put("/api/admin/categories/batch/sort", json=[{"id": cid, "sortOrder": 9}])
    )
    assert sorted_body["data"]["updatedCount"] == 1
    assert sorted_body["data"]["totalCount"] == 1

    # 切换状态并验证过滤结果同步变化
    toggled = _envelope(admin_client.put(f"/api/admin/categories/{cid}/toggle"))
    assert toggled["data"]["enabled"] is False
    disabled = _envelope(admin_client.get("/api/admin/categories", params={"enabled": False}))["data"]
    assert any(item["id"] == cid for item in disabled)
    enabled = _envelope(admin_client.get("/api/admin/categories", params={"enabled": True}))["data"]
    assert all(item["id"] != cid for item in enabled)

    # 删除并从列表消失
    deleted = _json(admin_client.delete(f"/api/admin/categories/{cid}"))
    assert deleted.get("code") == 200
    remaining = _envelope(admin_client.get("/api/admin/categories"))["data"]
    assert all(item["id"] != cid for item in remaining)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_category_filters_isolate_records(admin_client, temp_category):
    """enabled / level / parentId 过滤条件相互隔离，返回项都满足条件。"""
    parent_id = temp_category["id"]
    child_code = f"FUNC{uuid.uuid4().hex[:10]}"
    created = _envelope(
        admin_client.post(
            "/api/admin/categories",
            json={
                "name": "子分类",
                "code": child_code,
                "parentId": parent_id,
                "level": 2,
                "sortOrder": 2,
                "enabled": False,
            },
        )
    )["data"]
    child_id = created["id"]
    try:
        by_level_1 = _envelope(admin_client.get("/api/admin/categories", params={"level": 1}))["data"]
        assert all(item["level"] == 1 for item in by_level_1)
        assert any(item["id"] == parent_id for item in by_level_1)
        assert all(item["id"] != child_id for item in by_level_1)

        by_level_2 = _envelope(admin_client.get("/api/admin/categories", params={"level": 2}))["data"]
        assert all(item["level"] == 2 for item in by_level_2)
        assert any(item["id"] == child_id for item in by_level_2)

        by_parent = _envelope(admin_client.get("/api/admin/categories", params={"parentId": parent_id}))["data"]
        assert [item["id"] for item in by_parent] == [child_id]

        disabled = _envelope(admin_client.get("/api/admin/categories", params={"enabled": False}))["data"]
        assert any(item["id"] == child_id for item in disabled)
        assert all(item["id"] != parent_id for item in disabled)
    finally:
        admin_client.delete(f"/api/admin/categories/{child_id}")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_category_tree_matches_flat_list(admin_client, temp_category):
    """树中每个节点都能在平铺列表中按 id 找到，且 id 不重复。"""
    flat = _envelope(admin_client.get("/api/admin/categories"))["data"]
    flat_by_id = {item["id"]: item for item in flat}
    tree = _envelope(admin_client.get("/api/admin/categories/tree"))["data"]

    seen = set()

    def walk(nodes):
        for node in nodes:
            nid = node["id"]
            assert nid not in seen, f"树中节点重复: {nid}"
            seen.add(nid)
            assert nid in flat_by_id, f"树中节点 {nid} 不在平铺列表"
            assert node["name"] == flat_by_id[nid]["name"]
            walk(node.get("children") or [])

    walk(tree)
    assert temp_category["id"] in seen


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_category_validation_guards(admin_client, temp_category):
    """不存在资源、缺少必填字段、重复 code、删除含子分类父级均返回失败信封。"""
    missing_update = admin_client.put("/api/admin/categories/999999999", json={"name": "x"})
    assert missing_update.status_code == 404
    body = _envelope(missing_update, 404)
    assert "分类不存在" in body["message"]

    missing_rules = admin_client.put(f"/api/admin/categories/{temp_category['id']}/rules", json={})
    assert missing_rules.status_code == 400
    body = _envelope(missing_rules, 400)
    assert "特殊规则" in body["message"]

    missing_delete = admin_client.delete("/api/admin/categories/999999999")
    assert missing_delete.status_code == 400
    body = _envelope(missing_delete, 400)
    assert "分类不存在" in body["message"]

    duplicate = admin_client.post(
        "/api/admin/categories",
        json={"name": "重复编码", "code": temp_category["code"], "level": 1},
    )
    dup_body = _json(duplicate)
    assert dup_body.get("code") != 200
    assert "分类代码已存在" in dup_body.get("message", "")

    child = _envelope(
        admin_client.post(
            "/api/admin/categories",
            json={
                "name": "待删除校验子分类",
                "code": f"FUNC{uuid.uuid4().hex[:10]}",
                "parentId": temp_category["id"],
                "level": 2,
            },
        )
    )["data"]
    try:
        blocked_delete = admin_client.delete(f"/api/admin/categories/{temp_category['id']}")
        assert blocked_delete.status_code == 400
        blocked_body = _envelope(blocked_delete, 400)
        assert "子分类" in blocked_body["message"]
    finally:
        admin_client.delete(f"/api/admin/categories/{child['id']}")


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_category_permission_guard_is_consistent(admin_client):
    """受 @RequirePermission 保护的类目相关端点对管理员 JWT 统一返回 403 信封。"""
    allowed_messages = ("用户类型不正确", "权限不足，无法访问该资源")
    for path in (
        "/api/admin/category-access-rules",
        "/api/admin/category-access-rules/statistics",
        "/api/admin/category-logs",
        "/api/admin/service-categories/1/children",
        "/api/admin/service-templates",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 403, f"{path} 期望 403，实际 {resp.status_code}"
        body = _envelope(resp, 403)
        assert body["message"] in allowed_messages
        assert body["success"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_category_merchant_public_and_guarded_endpoints(http_client):
    """商家侧：类目准入要求接口公开可用；受保护接口未登录/商家 token 均被拒绝。"""
    http_client.set_token(None)
    try:
        for category_type in ("service", "product"):
            resp = http_client.get(
                "/api/merchant/category-access-rules/requirements/1",
                params={"categoryType": category_type},
            )
            assert resp.status_code == 200
            body = _envelope(resp)
            assert isinstance(body["data"], list)

        guarded = http_client.get("/api/merchant/service-templates/available")
        assert guarded.status_code == 403
        assert _envelope(guarded, 403)["success"] is False

        login = http_client.post(
            "/api/auth/merchant/login",
            json={"phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"]},
        )
        token = (_json(login).get("data") or {}).get("token")
        assert token, "无法获取商家 token"
        http_client.set_token(token)
        validated = http_client.post(
            "/api/merchant/category-access-rules/validate",
            json={"merchantId": 1, "categoryType": "service", "categoryId": 1},
        )
        assert validated.status_code == 403
        assert _envelope(validated, 403)["success"] is False
    finally:
        http_client.set_token(None)
