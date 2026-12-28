"""Content 模块功能测试（跨接口业务行为）。

说明：
- Content 模块（知识文章 / 知识库 / KOL 协作 / UGC 内容）的 Service 当前为 stub（返回 null / 空 Page / 空列表 / false）。
- 功能测试只断言可观测行为：统一信封、角色矩阵（merchant / user / admin）、CRUD 消息链路、
  分页结构一致、参数校验、权限边界。
- 当前已知缺陷（按真实行为断言并在用例文档记录）：
  1. 文章/知识库/UGC 审核等接口从 JWT username 解析 Long，管理员用户名为 "admin" 时返回 400 "For input string"；
  2. UGC 审核缺少必填 status 参数时返回 HTTP 500 信封。
- 该模块在 petshop-vue 中没有前端路由/页面，E2E 不适用。
"""
from __future__ import annotations

import pytest

from config.settings import ADMIN_CREDENTIALS, MERCHANT_CREDENTIALS, USER_CREDENTIALS

MODULE = "content"

ARTICLE_BODY = {"title": "t", "content": "c"}
KB_BODY = {"title": "t", "content": "c"}
UGC_BODY = {"title": "t", "content": "c"}
KOL_BODY = {
    "kolName": "张三",
    "kolPlatform": "抖音",
    "kolAccount": "zs",
    "merchantId": 1,
    "collaborationType": "PROMOTION",
    "startTime": "2026-01-01T00:00:00",
    "contractAmount": 100,
    "commissionRate": 0.1,
}


def _json(resp):
    assert "application/json" in (resp.headers.get("content-type") or ""), f"非 JSON 响应: {resp.status_code}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert isinstance(body.get("message"), (str, type(None)))
    assert "data" in body
    return body


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    http_client.set_token(_login(http_client, "/api/auth/admin/login", {
        "username": ADMIN_CREDENTIALS["username"], "password": ADMIN_CREDENTIALS["password"],
    }))
    yield http_client
    http_client.set_token(None)


@pytest.fixture(scope="module")
def merchant_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/merchant/login", {
        "phone": MERCHANT_CREDENTIALS["username"], "password": MERCHANT_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)


@pytest.fixture(scope="module")
def user_client(http_client):
    other = http_client.__class__()
    other.set_token(_login(other, "/api/auth/login", {
        "phone": USER_CREDENTIALS["username"], "password": USER_CREDENTIALS["password"],
    }))
    yield other
    other.set_token(None)


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_article_role_matrix_and_validation(merchant_client, admin_client, user_client):
    """知识文章写操作：商家成功、管理员因用户名解析失败 400、普通用户 403；缺字段 400。"""
    published = _envelope(merchant_client.post("/api/v1/knowledge/articles", json=ARTICLE_BODY))
    assert published["message"] == "文章发布成功"
    assert published["data"] is None

    missing = merchant_client.post("/api/v1/knowledge/articles", json={})
    assert missing.status_code == 400
    assert _envelope(missing, 400)["message"] == "Validation failed"

    admin_post = admin_client.post("/api/v1/knowledge/articles", json=ARTICLE_BODY)
    assert admin_post.status_code == 400
    assert "For input string" in _envelope(admin_post, 400)["message"]

    user_post = user_client.post("/api/v1/knowledge/articles", json=ARTICLE_BODY)
    assert user_post.status_code == 403
    assert _envelope(user_post, 403)["success"] is False

    updated = _envelope(merchant_client.put("/api/v1/knowledge/articles/1", json=ARTICLE_BODY))
    assert updated["message"] == "文章更新成功"
    assert admin_client.put("/api/v1/knowledge/articles/1", json=ARTICLE_BODY).status_code == 400
    assert user_client.put("/api/v1/knowledge/articles/1", json=ARTICLE_BODY).status_code == 403

    deleted = _envelope(merchant_client.delete("/api/v1/knowledge/articles/1"))
    assert deleted["message"] == "文章删除成功"
    assert admin_client.delete("/api/v1/knowledge/articles/1").status_code == 400
    assert user_client.delete("/api/v1/knowledge/articles/1").status_code == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_article_query_flow_consistent(merchant_client):
    """文章读链路：搜索分页、推荐列表、详情、点赞结构一致。"""
    search = _envelope(merchant_client.get("/api/v1/knowledge/articles/search"))["data"]
    assert search["records"] == []
    assert search["total"] == 0
    assert search["pageNum"] == 1
    assert search["pageSize"] == 10
    assert search["pages"] == 0

    recommend = _envelope(merchant_client.get("/api/v1/knowledge/articles/recommend/1"))["data"]
    assert isinstance(recommend, list)

    detail = _envelope(merchant_client.get("/api/v1/knowledge/articles/1"))
    assert detail["message"] == "获取文章详情成功"
    assert detail["data"] is None

    like = _envelope(merchant_client.post("/api/v1/knowledge/articles/1/like"))
    assert like["message"] == "点赞成功"
    assert like["data"] is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_base_lifecycle_and_review_guards(merchant_client, admin_client):
    """知识库：创建/更新/提交/删除链路；审核接口仅管理员可用且当前管理员解析失败；搜索/详情/点赞结构一致。"""
    assert _envelope(merchant_client.post("/api/v1/knowledge-base", json=KB_BODY))["message"] == "文章创建成功"
    assert _envelope(merchant_client.put("/api/v1/knowledge-base/1", json=KB_BODY))["message"] == "文章更新成功"
    assert _envelope(merchant_client.post("/api/v1/knowledge-base/1/submit"))["message"] == "文章已提交审核"
    assert _envelope(merchant_client.delete("/api/v1/knowledge-base/1"))["message"] == "文章删除成功"

    search = _envelope(merchant_client.get("/api/v1/knowledge-base/search"))["data"]
    assert search["records"] == []
    assert set(("records", "total", "pageNum", "pageSize", "pages")).issubset(search.keys())

    detail = _envelope(merchant_client.get("/api/v1/knowledge-base/1"))
    assert detail["message"] == "获取文章详情成功"
    assert detail["data"] is None
    assert _envelope(merchant_client.post("/api/v1/knowledge-base/1/like"))["message"] == "点赞成功"

    for action in ("approve", "reject"):
        body = {"reason": "x"} if action == "reject" else None
        merchant_resp = merchant_client.post(f"/api/v1/knowledge-base/1/{action}", json=body)
        assert merchant_resp.status_code == 403
        admin_resp = admin_client.post(f"/api/v1/knowledge-base/1/{action}", json=body)
        assert admin_resp.status_code == 400
        assert "For input string" in _envelope(admin_resp, 400)["message"]


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_kol_collaboration_flow(merchant_client):
    """KOL 协作：创建/效果/结算/状态更新/按 KOL 与商家查询/详情不存在；缺字段校验失败。"""
    created = _envelope(merchant_client.post("/api/v1/kol/collaborations", json=KOL_BODY))
    assert created["message"] == "KOL协作创建成功"
    assert created["data"] is None

    effect = _envelope(merchant_client.get("/api/v1/kol/collaborations/1/effect"))
    assert effect["message"] == "success"
    assert effect["data"] is None

    settled = _envelope(merchant_client.post("/api/v1/kol/collaborations/1/settle", json={"settlementAmount": 10}))
    assert settled["message"] == "佣金结算成功"

    by_kol = _envelope(merchant_client.get("/api/v1/kol/collaborations/kol/test"))["data"]
    assert isinstance(by_kol, list)
    by_merchant = _envelope(merchant_client.get("/api/v1/kol/collaborations/merchant/1"))["data"]
    assert isinstance(by_merchant, list)

    detail = _envelope(merchant_client.get("/api/v1/kol/collaborations/1"), 404)
    assert detail["message"] == "协作记录不存在"

    status = _envelope(merchant_client.put("/api/v1/kol/collaborations/1/status", params={"status": "COMPLETED"}))
    assert status["message"] == "状态更新成功"

    for path in ("/api/v1/kol/collaborations", "/api/v1/kol/collaborations/1/settle"):
        resp = merchant_client.post(path, json={})
        assert resp.status_code == 400
        assert _envelope(resp, 400)["message"] == "Validation failed"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_ugc_content_user_flow_and_audit_guards(user_client, merchant_client, admin_client):
    """UGC：普通用户发布/互动/查询/删除成功；非用户角色被拒；审核参数与角色守卫按真实行为返回。"""
    published = _envelope(user_client.post("/api/v1/ugc/contents", json=UGC_BODY))
    assert published["message"] == "内容发布成功，等待审核"

    interacted = _envelope(user_client.post("/api/v1/ugc/contents/1/interact", json={"interactionType": "LIKE"}))
    assert interacted["message"] == "互动成功"
    assert interacted["data"] is False

    for client in (merchant_client, admin_client):
        resp = client.post("/api/v1/ugc/contents", json=UGC_BODY)
        assert resp.status_code == 403
        assert _envelope(resp, 403)["success"] is False

    listing = _envelope(user_client.get("/api/v1/ugc/contents"))["data"]
    assert listing["records"] == []
    assert set(("records", "total", "pageNum", "pageSize", "pages")).issubset(listing.keys())

    by_user = _envelope(user_client.get("/api/v1/ugc/contents/user/1"))["data"]
    assert isinstance(by_user, list)

    detail = _envelope(user_client.get("/api/v1/ugc/contents/1"))
    assert detail["message"] == "获取内容详情成功"
    assert detail["data"] is None

    deleted = _envelope(user_client.delete("/api/v1/ugc/contents/1"))
    assert deleted["message"] == "删除成功"
    assert deleted["data"] is False
    for client in (merchant_client, admin_client):
        assert client.delete("/api/v1/ugc/contents/1").status_code == 403

    missing_body = user_client.post("/api/v1/ugc/contents", json={})
    assert missing_body.status_code == 400
    assert _envelope(missing_body, 400)["message"] == "Validation failed"

    missing_status = admin_client.post("/api/v1/ugc/contents/1/audit")
    assert missing_status.status_code == 500
    assert _envelope(missing_status, 500)["success"] is False

    admin_audit = admin_client.post("/api/v1/ugc/contents/1/audit", params={"status": "approved"})
    assert admin_audit.status_code == 400
    assert "For input string" in _envelope(admin_audit, 400)["message"]
    for client in (merchant_client, user_client):
        assert client.post("/api/v1/ugc/contents/1/audit", params={"status": "approved"}).status_code == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_pagination_contract_consistent_across_content_lists(merchant_client, user_client):
    """三类列表/搜索接口使用同一分页结构：records/total/pageNum/pageSize/pages。"""
    responses = [
        _envelope(merchant_client.get("/api/v1/knowledge/articles/search")),
        _envelope(merchant_client.get("/api/v1/knowledge-base/search")),
        _envelope(user_client.get("/api/v1/ugc/contents")),
    ]
    required = {"records", "total", "pageNum", "pageSize", "pages"}
    for body in responses:
        data = body["data"]
        assert isinstance(data, dict)
        assert required.issubset(data.keys())
        assert isinstance(data["records"], list)
        assert isinstance(data["total"], int)
        assert isinstance(data["pageNum"], int)
        assert isinstance(data["pageSize"], int)
        assert isinstance(data["pages"], int)
