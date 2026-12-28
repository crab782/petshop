import pytest

MODULE = "content"


def _json(resp):
    try:
        return resp.json()
    except Exception:
        return {}


def _login_token(kind):
    from clients.http_client import HttpClient
    from clients.auth_client import AuthClient
    c = HttpClient()
    ac = AuthClient(c)
    if kind == "admin":
        _, token = ac.login_admin("admin", "123456")
    elif kind == "merchant":
        _, token = ac.login_merchant("13912340001", "123456")
    else:
        _, token = ac.login_user("13412340001", "123456")
    c.close()
    if not token:
        pytest.skip(f"无法获取 {kind} token")
    return token


@pytest.fixture(scope="module")
def admin_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_login_token("admin"))
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def merchant_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_login_token("merchant"))
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def user_client():
    from clients.http_client import HttpClient
    c = HttpClient()
    c.set_token(_login_token("user"))
    yield c
    c.set_token(None)
    c.close()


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


# ---------- KnowledgeArticleController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_article_publish_merchant_success_admin_parse_error_user_forbidden(merchant_client, admin_client, user_client):
    r_m = merchant_client.post("/api/v1/knowledge/articles", json=ARTICLE_BODY)
    b_m = _json(r_m)
    assert r_m.status_code == 200
    assert b_m.get("code") == 200
    assert b_m.get("message") == "文章发布成功"
    assert b_m.get("data") is None

    # admin username cannot be parsed to Long by controller.
    r_a = admin_client.post("/api/v1/knowledge/articles", json=ARTICLE_BODY)
    b_a = _json(r_a)
    assert r_a.status_code == 400
    assert b_a.get("code") == 400
    assert "For input string" in (b_a.get("message") or "")

    r_u = user_client.post("/api/v1/knowledge/articles", json=ARTICLE_BODY)
    b_u = _json(r_u)
    assert r_u.status_code == 403
    assert b_u.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_article_publish_missing_body_validation(merchant_client):
    r = merchant_client.post("/api/v1/knowledge/articles", json={})
    b = _json(r)
    assert r.status_code == 400
    assert b.get("code") == 400
    assert b.get("message") == "Validation failed"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_article_search_recommend_detail_like(merchant_client):
    r_search = merchant_client.get("/api/v1/knowledge/articles/search")
    b_search = _json(r_search)
    assert r_search.status_code == 200
    assert b_search.get("code") == 200
    assert isinstance(b_search.get("data"), dict)
    assert b_search["data"].get("records") == []

    r_rec = merchant_client.get("/api/v1/knowledge/articles/recommend/1")
    b_rec = _json(r_rec)
    assert r_rec.status_code == 200
    assert b_rec.get("code") == 200
    assert isinstance(b_rec.get("data"), list)

    r_detail = merchant_client.get("/api/v1/knowledge/articles/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("message") == "获取文章详情成功"
    assert b_detail.get("data") is None

    r_like = merchant_client.post("/api/v1/knowledge/articles/1/like")
    b_like = _json(r_like)
    assert r_like.status_code == 200
    assert b_like.get("code") == 200
    assert b_like.get("message") == "点赞成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_article_update_delete_permissions(merchant_client, admin_client, user_client):
    r_update = merchant_client.put("/api/v1/knowledge/articles/1", json=ARTICLE_BODY)
    b_update = _json(r_update)
    assert r_update.status_code == 200
    assert b_update.get("code") == 200
    assert b_update.get("message") == "文章更新成功"

    r_admin = admin_client.put("/api/v1/knowledge/articles/1", json=ARTICLE_BODY)
    b_admin = _json(r_admin)
    assert r_admin.status_code == 400
    assert "For input string" in (b_admin.get("message") or "")

    r_user = user_client.put("/api/v1/knowledge/articles/1", json=ARTICLE_BODY)
    b_user = _json(r_user)
    assert r_user.status_code == 403
    assert b_user.get("code") == 403

    r_del_m = merchant_client.delete("/api/v1/knowledge/articles/1")
    b_del_m = _json(r_del_m)
    assert r_del_m.status_code == 200
    assert b_del_m.get("code") == 200
    assert b_del_m.get("message") == "文章删除成功"

    r_del_a = admin_client.delete("/api/v1/knowledge/articles/1")
    b_del_a = _json(r_del_a)
    assert r_del_a.status_code == 400
    assert "For input string" in (b_del_a.get("message") or "")

    r_del_u = user_client.delete("/api/v1/knowledge/articles/1")
    b_del_u = _json(r_del_u)
    assert r_del_u.status_code == 403
    assert b_del_u.get("code") == 403


# ---------- KnowledgeBaseController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_base_create_update_delete_merchant_success(merchant_client):
    r_create = merchant_client.post("/api/v1/knowledge-base", json=KB_BODY)
    b_create = _json(r_create)
    assert r_create.status_code == 200
    assert b_create.get("code") == 200
    assert b_create.get("message") == "文章创建成功"

    r_update = merchant_client.put("/api/v1/knowledge-base/1", json=KB_BODY)
    b_update = _json(r_update)
    assert r_update.status_code == 200
    assert b_update.get("code") == 200
    assert b_update.get("message") == "文章更新成功"

    r_delete = merchant_client.delete("/api/v1/knowledge-base/1")
    b_delete = _json(r_delete)
    assert r_delete.status_code == 200
    assert b_delete.get("code") == 200
    assert b_delete.get("message") == "文章删除成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_base_search_detail_like(merchant_client):
    r_search = merchant_client.get("/api/v1/knowledge-base/search")
    b_search = _json(r_search)
    assert r_search.status_code == 200
    assert b_search.get("code") == 200
    assert isinstance(b_search.get("data"), dict)
    assert b_search["data"].get("records") == []

    r_detail = merchant_client.get("/api/v1/knowledge-base/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("message") == "获取文章详情成功"
    assert b_detail.get("data") is None

    r_like = merchant_client.post("/api/v1/knowledge-base/1/like")
    b_like = _json(r_like)
    assert r_like.status_code == 200
    assert b_like.get("code") == 200
    assert b_like.get("message") == "点赞成功"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_knowledge_base_submit_admin_parse_error_merchant_forbidden_approve(merchant_client, admin_client):
    r_submit = merchant_client.post("/api/v1/knowledge-base/1/submit")
    b_submit = _json(r_submit)
    assert r_submit.status_code == 200
    assert b_submit.get("code") == 200
    assert b_submit.get("message") == "文章已提交审核"
    assert b_submit.get("data") is None

    # approve/reject are ADMIN-only; merchant gets 403, admin gets 400 because username cannot be parsed.
    r_app_m = merchant_client.post("/api/v1/knowledge-base/1/approve")
    b_app_m = _json(r_app_m)
    assert r_app_m.status_code == 403
    assert b_app_m.get("code") == 403

    r_app_a = admin_client.post("/api/v1/knowledge-base/1/approve")
    b_app_a = _json(r_app_a)
    assert r_app_a.status_code == 400
    assert "For input string" in (b_app_a.get("message") or "")

    r_rej_m = merchant_client.post("/api/v1/knowledge-base/1/reject", json={"reason": "x"})
    b_rej_m = _json(r_rej_m)
    assert r_rej_m.status_code == 403
    assert b_rej_m.get("code") == 403

    r_rej_a = admin_client.post("/api/v1/knowledge-base/1/reject", json={"reason": "x"})
    b_rej_a = _json(r_rej_a)
    assert r_rej_a.status_code == 400
    assert "For input string" in (b_rej_a.get("message") or "")


# ---------- KolCollaborationController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_kol_collaboration_crud_and_queries(merchant_client):
    r_create = merchant_client.post("/api/v1/kol/collaborations", json=KOL_BODY)
    b_create = _json(r_create)
    assert r_create.status_code == 200
    assert b_create.get("code") == 200
    assert b_create.get("message") == "KOL协作创建成功"
    assert b_create.get("data") is None

    r_effect = merchant_client.get("/api/v1/kol/collaborations/1/effect")
    b_effect = _json(r_effect)
    assert r_effect.status_code == 200
    assert b_effect.get("code") == 200
    assert b_effect.get("message") == "success"
    assert b_effect.get("data") is None

    r_settle = merchant_client.post("/api/v1/kol/collaborations/1/settle", json={"settlementAmount": 10})
    b_settle = _json(r_settle)
    assert r_settle.status_code == 200
    assert b_settle.get("code") == 200
    assert b_settle.get("message") == "佣金结算成功"
    assert b_settle.get("data") is None

    r_by_kol = merchant_client.get("/api/v1/kol/collaborations/kol/test")
    b_by_kol = _json(r_by_kol)
    assert r_by_kol.status_code == 200
    assert b_by_kol.get("code") == 200
    assert isinstance(b_by_kol.get("data"), list)

    r_detail = merchant_client.get("/api/v1/kol/collaborations/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 404
    assert b_detail.get("message") == "协作记录不存在"

    r_by_merchant = merchant_client.get("/api/v1/kol/collaborations/merchant/1")
    b_by_merchant = _json(r_by_merchant)
    assert r_by_merchant.status_code == 200
    assert b_by_merchant.get("code") == 200
    assert isinstance(b_by_merchant.get("data"), list)

    r_status = merchant_client.put("/api/v1/kol/collaborations/1/status", params={"status": "COMPLETED"})
    b_status = _json(r_status)
    assert r_status.status_code == 200
    assert b_status.get("code") == 200
    assert b_status.get("message") == "状态更新成功"
    assert b_status.get("data") is None


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_kol_collaboration_missing_required_body_validation(merchant_client):
    r_create = merchant_client.post("/api/v1/kol/collaborations", json={})
    b_create = _json(r_create)
    assert r_create.status_code == 400
    assert b_create.get("code") == 400
    assert b_create.get("message") == "Validation failed"

    r_settle = merchant_client.post("/api/v1/kol/collaborations/1/settle", json={})
    b_settle = _json(r_settle)
    assert r_settle.status_code == 400
    assert b_settle.get("code") == 400
    assert b_settle.get("message") == "Validation failed"


# ---------- UgcContentController ----------

@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_ugc_content_publish_interact_user_success(merchant_client, admin_client, user_client):
    r_u = user_client.post("/api/v1/ugc/contents", json=UGC_BODY)
    b_u = _json(r_u)
    assert r_u.status_code == 200
    assert b_u.get("code") == 200
    assert b_u.get("message") == "内容发布成功，等待审核"
    assert b_u.get("data") is None

    r_interact = user_client.post("/api/v1/ugc/contents/1/interact", json={"interactionType": "LIKE"})
    b_interact = _json(r_interact)
    assert r_interact.status_code == 200
    assert b_interact.get("code") == 200
    assert b_interact.get("message") == "互动成功"
    assert b_interact.get("data") is False

    # non-USER roles are forbidden
    for client in (merchant_client, admin_client):
        r = client.post("/api/v1/ugc/contents", json=UGC_BODY)
        b = _json(r)
        assert r.status_code == 403
        assert b.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_ugc_content_publish_missing_body_validation(user_client):
    r = user_client.post("/api/v1/ugc/contents", json={})
    b = _json(r)
    assert r.status_code == 400
    assert b.get("code") == 400
    assert b.get("message") == "Validation failed"

    r2 = user_client.post("/api/v1/ugc/contents/1/interact", json={})
    b2 = _json(r2)
    assert r2.status_code == 400
    assert b2.get("code") == 400
    assert b2.get("message") == "Validation failed"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_ugc_content_audit_admin_parse_error(merchant_client, admin_client, user_client):
    # status is required query param.
    r_missing = admin_client.post("/api/v1/ugc/contents/1/audit")
    b_missing = _json(r_missing)
    assert r_missing.status_code == 500
    assert b_missing.get("code") == 500

    # ADMIN passes PreAuthorize but controller cannot parse "admin" username to Long.
    r_admin = admin_client.post("/api/v1/ugc/contents/1/audit", params={"status": "approved"})
    b_admin = _json(r_admin)
    assert r_admin.status_code == 400
    assert "For input string" in (b_admin.get("message") or "")

    for client in (merchant_client, user_client):
        r = client.post("/api/v1/ugc/contents/1/audit", params={"status": "approved"})
        b = _json(r)
        assert r.status_code == 403
        assert b.get("code") == 403


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_ugc_content_list_detail_delete(user_client, merchant_client, admin_client):
    r_list = user_client.get("/api/v1/ugc/contents")
    b_list = _json(r_list)
    assert r_list.status_code == 200
    assert b_list.get("code") == 200
    assert isinstance(b_list.get("data"), dict)
    assert b_list["data"].get("records") == []

    r_by_user = user_client.get("/api/v1/ugc/contents/user/1")
    b_by_user = _json(r_by_user)
    assert r_by_user.status_code == 200
    assert b_by_user.get("code") == 200
    assert isinstance(b_by_user.get("data"), list)

    r_detail = user_client.get("/api/v1/ugc/contents/1")
    b_detail = _json(r_detail)
    assert r_detail.status_code == 200
    assert b_detail.get("code") == 200
    assert b_detail.get("message") == "获取内容详情成功"
    assert b_detail.get("data") is None

    r_delete = user_client.delete("/api/v1/ugc/contents/1")
    b_delete = _json(r_delete)
    assert r_delete.status_code == 200
    assert b_delete.get("code") == 200
    assert b_delete.get("message") == "删除成功"
    assert b_delete.get("data") is False

    for client in (merchant_client, admin_client):
        r = client.delete("/api/v1/ugc/contents/1")
        b = _json(r)
        assert r.status_code == 403
        assert b.get("code") == 403
