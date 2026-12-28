"""OA 模块接口成功路径测试。

覆盖 `tests-api/contracts/modules/oa.yaml` 全部 140 个端点：
- 平台端 `/api/admin/oa/**` 88 个端点（管理员 token）
- 商家端 `/api/merchant/oa/**` 52 个端点（商家 token，当前实际无需登录即可访问）

说明：Service 多为 stub，成功断言按当前真实响应（固定返回值、空集合、固定消息）编写；
数据库支撑的实体（活动、公告、通知、角色、权限）在用例内创建并尽量清理。
"""
import pytest

MODULE = "oa"
DATES = {"startDate": "2026-01-01", "endDate": "2026-12-31"}


def _json(resp):
    ct = resp.headers.get("content-type") or ""
    assert "application/json" in ct, f"非 JSON 响应: {resp.status_code} {ct}"
    return resp.json()


def _envelope(resp, expected_code=200):
    body = _json(resp)
    assert isinstance(body, dict), f"期望统一信封，实际: {str(body)[:120]}"
    assert body.get("code") == expected_code, f"期望 code={expected_code}，实际 {body}"
    assert "message" in body
    assert "data" in body
    assert isinstance(body.get("success"), bool)
    return body


def _login(client, path, payload):
    resp = client.post(path, json=payload)
    token = (_json(resp).get("data") or {}).get("token")
    assert token, f"登录失败: {path}"
    return token


@pytest.fixture(scope="module")
def admin_client(http_client):
    c = http_client.__class__()
    c.set_token(_login(c, "/api/auth/admin/login", {"username": "admin", "password": "123456"}))
    yield c
    c.set_token(None)
    c.close()


@pytest.fixture(scope="module")
def merchant_client(http_client):
    c = http_client.__class__()
    c.set_token(_login(c, "/api/auth/merchant/login", {"phone": "13912340001", "password": "123456"}))
    yield c
    c.set_token(None)
    c.close()


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_admin_read_endpoints(admin_client):
    """平台端全部 42 个 GET 端点（参数合法时）返回当前真实响应结构。"""
    simple_cases = [
        ("/api/admin/oa/approval/process/list", "list"),
        ("/api/admin/oa/approval/process/list", "list"),
        ("/api/admin/oa/approval/instance/list", "list"),
        ("/api/admin/oa/approval/todo", "list"),
        ("/api/admin/oa/approval/done", "list"),
        ("/api/admin/oa/document/1", "none_or_dict"),
        ("/api/admin/oa/document/list", "list"),
        ("/api/admin/oa/document/1/reads", "list"),
        ("/api/admin/oa/document/1/stats", "dict"),
        ("/api/admin/oa/document/stats/overview", "none_or_dict"),
        ("/api/admin/oa/material/category/tree", "list"),
        ("/api/admin/oa/material/list", "list"),
        ("/api/admin/oa/material/1", "none"),
        ("/api/admin/oa/material/1/download", "dict"),
        ("/api/admin/oa/material/stats", "dict"),
        ("/api/admin/oa/meeting/room/list", "list"),
        ("/api/admin/oa/meeting/list", "list"),
        ("/api/admin/oa/task/list", "list"),
        ("/api/admin/oa/task/my-tasks", "list"),
        ("/api/admin/oa/task/stats", "dict"),
        ("/api/admin/oa/task/1", "none"),
        ("/api/admin/oa/activity/1", "none"),
        ("/api/admin/oa/activity/list", "dict"),
        ("/api/admin/oa/announcement/1", "none_or_dict"),
        ("/api/admin/oa/log/list", "list"),
        ("/api/admin/oa/log/1", "none"),
        ("/api/admin/oa/notification/1", "none_or_dict"),
        ("/api/admin/oa/notification/list", "list"),
        ("/api/admin/oa/notification/stats", "dict"),
        ("/api/admin/oa/role/1", "none_or_dict"),
        ("/api/admin/oa/role/list", "dict"),
        ("/api/admin/oa/role/permissions", "list"),
        ("/api/admin/oa/role/stats", "dict"),
    ]
    for path, kind in simple_cases:
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["success"] is True, path
        assert body["message"] == "success", path
        data = body["data"]
        if kind == "list":
            assert isinstance(data, list), path
        elif kind == "dict":
            assert isinstance(data, dict), path
        elif kind == "none":
            assert data is None, path
        else:
            assert data is None or isinstance(data, dict), path

    # 带查询参数/必填日期参数的 GET 端点
    query_cases = [
        ("/api/admin/oa/approval/process/list?type=leave&active=true", list),
        ("/api/admin/oa/approval/instance/list?status=pending&type=leave", list),
        ("/api/admin/oa/document/list?status=draft&type=notice&keyword=通知", list),
        ("/api/admin/oa/document/1/reads?confirmed=true", list),
        ("/api/admin/oa/document/stats/trend?startDate=2026-01-01&endDate=2026-12-31&type=day", dict),
        ("/api/admin/oa/material/list?keyword=abc&category=1&isPublic=true", list),
        ("/api/admin/oa/meeting/room/list?available=true", list),
        ("/api/admin/oa/meeting/list?status=scheduled&startDate=2026-01-01&endDate=2026-12-31", list),
        ("/api/admin/oa/activity/list?keyword=&type=&status=&startDate=2026-01-01&endDate=2026-12-31&page=0&pageSize=10", dict),
        ("/api/admin/oa/notification/list?userId=1&type=system&isRead=false", list),
        ("/api/admin/oa/role/list?page=0&pageSize=10", dict),
    ]
    for path, expected_type in query_cases:
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] == "success", path
        assert isinstance(body["data"], expected_type), path

    for path in (
        "/api/admin/oa/meeting/stats?startDate=2026-01-01&endDate=2026-12-31",
        "/api/admin/oa/activity/stats?startDate=2026-01-01&endDate=2026-12-31",
        "/api/admin/oa/log/stats?startDate=2026-01-01&endDate=2026-12-31",
        "/api/admin/oa/log/stats/operator?startDate=2026-01-01&endDate=2026-12-31",
        "/api/admin/oa/log/stats/type?startDate=2026-01-01&endDate=2026-12-31",
        "/api/admin/oa/log/export?startDate=2026-01-01&endDate=2026-12-31&operationType=CREATE",
    ):
        resp = admin_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] == "success", path
        assert isinstance(body["data"], dict), path

    unread = admin_client.get("/api/admin/oa/notification/unread-count?userId=1")
    assert unread.status_code == 200
    unread_body = _envelope(unread)
    assert isinstance(unread_body["data"].get("count"), int)

    detail = admin_client.get("/api/admin/oa/material/1/download")
    download_body = _envelope(detail)
    assert download_body["data"]["downloadUrl"] == "/api/admin/oa/material/1/file"
    assert download_body["data"]["message"] == "下载失败"

    msg_doc = _envelope(admin_client.get("/api/admin/oa/document/1/stats"))["data"]
    assert msg_doc == {"readCount": 0, "confirmCount": 0, "unconfirmedCount": 0}

    stats = _envelope(admin_client.get("/api/admin/oa/role/stats"))["data"]
    assert "totalRoles" in stats and "totalPermissions" in stats

    export = _envelope(admin_client.get("/api/admin/oa/log/export", params=DATES))["data"]
    assert export["downloadUrl"].endswith("startDate=2026-01-01&endDate=2026-12-31")
    assert export["message"] == "导出准备中，请稍后下载"


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_admin_stub_writes_and_validated_outputs(admin_client):
    """平台端 stub 写接口：合法请求返回 200 与固定成功消息。"""
    # 审批流程 / 实例 / 动作
    body = _envelope(admin_client.post("/api/admin/oa/approval/process", json={"name": "测试流程", "type": "leave"}))
    assert body["message"] == "success" and body["data"] == 0
    body = _envelope(admin_client.put("/api/admin/oa/approval/process/1", json={"name": "测试流程2", "type": "leave"}))
    assert body["message"] == "success" and body["data"] is False
    body = _envelope(admin_client.delete("/api/admin/oa/approval/process/1"))
    assert body["message"] == "success" and body["data"] is False
    body = _envelope(admin_client.post("/api/admin/oa/approval/instance", json={"type": "LEAVE", "reason": "测试"}))
    assert body["message"] == "success" and body["data"] == 0
    action = {"approvalId": 1, "nodeId": 1, "action": "APPROVE", "status": "APPROVED", "opinion": "同意"}
    body = _envelope(admin_client.post("/api/admin/oa/approval/action/approve", json=action))
    assert body["message"] == "success" and body["data"] is False
    body = _envelope(admin_client.post("/api/admin/oa/approval/action/reject", json={**action, "status": "REJECTED"}))
    assert body["message"] == "success" and body["data"] is False

    # 公文 stub 写接口
    for method, path, expected_message, expected_data in (
        ("post", "/api/admin/oa/document", "公文创建成功", None),
        ("put", "/api/admin/oa/document/1", "公文更新成功", False),
        ("delete", "/api/admin/oa/document/1", "公文删除成功", False),
        ("post", "/api/admin/oa/document/1/publish", "公文发布成功", False),
        ("post", "/api/admin/oa/document/1/read", "阅读成功", False),
        ("post", "/api/admin/oa/document/1/confirm", "确认成功", False),
    ):
        kwargs = {"json": {}} if method in ("post", "put") else {}
        resp = getattr(admin_client, method)(path, **kwargs)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] == expected_message, path
        assert body["data"] == expected_data, path

    # 资料分类 / 上传 / 会议 / 任务
    body = _envelope(admin_client.post(
        "/api/admin/oa/material/category",
        json={"categoryName": "测试分类", "categoryCode": "test_cat", "parentId": 0},
    ))
    assert body["message"] == "资料分类创建成功" and body["data"] == 0

    upload = admin_client.post(
        "/api/admin/oa/material/upload",
        files={"file": ("test.txt", b"hello", "text/plain")},
        data={"title": "测试资料", "description": "desc"},
    )
    assert upload.status_code == 200
    upload_body = _envelope(upload)
    assert upload_body["message"] == "资料上传成功" and upload_body["data"] == 0

    body = _envelope(admin_client.post(
        "/api/admin/oa/meeting/room",
        json={"name": "测试会议室", "location": "1F", "capacity": 10, "status": 1},
    ))
    assert body["message"] == "会议室创建成功" and body["data"] == 0

    body = _envelope(admin_client.post("/api/admin/oa/meeting", json={}))
    assert body["message"] == "会议创建成功" and body["data"] == 0

    body = _envelope(admin_client.post(
        "/api/admin/oa/meeting/1/checkin", json={"meetingId": 1, "attendeeId": 1}
    ))
    assert body["message"] == "签到成功" and body["data"] is False

    body = _envelope(admin_client.post("/api/admin/oa/task", json={}))
    assert body["message"] == "任务创建成功" and body["data"] == 0
    body = _envelope(admin_client.put("/api/admin/oa/task/1", json={}))
    assert body["message"] == "任务更新成功" and body["data"] is False
    body = _envelope(admin_client.post(
        "/api/admin/oa/task/1/progress",
        json={"taskId": 1, "progress": 50, "progressDescription": "完成一半"},
    ))
    assert body["message"] == "进度更新成功" and body["data"] is False


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_admin_db_backed_lifecycles(admin_client):
    """活动/公告/通知/角色/权限真实落库 CRUD 成功链路（用例内清理）。"""
    # 活动：单条与批量分支
    created = _envelope(admin_client.post("/api/admin/oa/activity", json={"name": "OA测试活动", "type": "training"}))["data"]
    assert isinstance(created, int) and created > 0
    try:
        detail = _envelope(admin_client.get(f"/api/admin/oa/activity/{created}"))
        assert detail["data"]["name"] == "OA测试活动"
        updated = _envelope(admin_client.put(
            f"/api/admin/oa/activity/{created}", json={"name": "OA测试活动2", "type": "training"}
        ))
        assert updated["message"] == "success" and updated["data"]["name"] == "OA测试活动2"
        enabled = _envelope(admin_client.post(f"/api/admin/oa/activity/{created}/enable"))
        assert enabled["message"] == "活动启用成功" and enabled["data"] is True
        disabled = _envelope(admin_client.post(f"/api/admin/oa/activity/{created}/disable"))
        assert disabled["message"] == "活动禁用成功" and disabled["data"] is True
        batch_enable = _envelope(admin_client.post("/api/admin/oa/activity/batch-enable", json=[created]))
        assert batch_enable["message"] == "批量启用成功" and batch_enable["data"] == 1
        batch_disable = _envelope(admin_client.post("/api/admin/oa/activity/batch-disable", json=[created]))
        assert batch_disable["message"] == "批量禁用成功" and batch_disable["data"] == 1
    finally:
        deleted = _envelope(admin_client.delete(f"/api/admin/oa/activity/{created}"))
        assert deleted["message"] == "活动删除成功" and deleted["data"] is True

    created = _envelope(admin_client.post("/api/admin/oa/activity", json={"name": "OA批量删除活动", "type": "training"}))["data"]
    assert created > 0
    batch_deleted = _envelope(admin_client.delete("/api/admin/oa/activity/batch-delete", json=[created]))
    assert batch_deleted["message"] == "批量删除成功" and batch_deleted["data"] == 1

    # 公告 CRUD
    ann_id = _envelope(admin_client.post(
        "/api/admin/oa/announcement", json={"title": "OA测试公告", "content": "内容"}
    ))["data"]
    assert isinstance(ann_id, int) and ann_id > 0
    try:
        detail = _envelope(admin_client.get(f"/api/admin/oa/announcement/{ann_id}"))
        assert detail["data"]["title"] == "OA测试公告"
        updated = _envelope(admin_client.put(
            f"/api/admin/oa/announcement/{ann_id}", json={"title": "OA测试公告2", "content": "内容2"}
        ))
        assert updated["message"] == "公告更新成功" and updated["data"] is True
        published = _envelope(admin_client.post(f"/api/admin/oa/announcement/{ann_id}/publish"))
        assert published["message"] == "公告发布成功" and published["data"] is True
        unpublished = _envelope(admin_client.post(f"/api/admin/oa/announcement/{ann_id}/unpublish"))
        assert unpublished["message"] == "公告下架成功" and unpublished["data"] is True
    finally:
        deleted = _envelope(admin_client.delete(f"/api/admin/oa/announcement/{ann_id}"))
        assert deleted["message"] == "公告删除成功" and deleted["data"] is True

    # 通知 CRUD + 批量已读
    notif_id = _envelope(admin_client.post(
        "/api/admin/oa/notification",
        json={"userId": 1, "title": "OA测试通知", "content": "内容", "type": "system", "isRead": False},
    ))["data"]
    assert isinstance(notif_id, int) and notif_id > 0
    try:
        detail = _envelope(admin_client.get(f"/api/admin/oa/notification/{notif_id}"))
        assert detail["data"]["title"] == "OA测试通知"
        marked = _envelope(admin_client.post(f"/api/admin/oa/notification/{notif_id}/read"))
        assert marked["message"] == "标记已读成功" and marked["data"] is True
        batch = _envelope(admin_client.post("/api/admin/oa/notification/batch-read", json=[notif_id]))
        assert batch["message"] == "批量标记已读成功" and batch["data"] is True
    finally:
        deleted = _envelope(admin_client.delete(f"/api/admin/oa/notification/{notif_id}"))
        assert deleted["message"] == "通知删除成功" and deleted["data"] is True

    read_all = _envelope(admin_client.post("/api/admin/oa/notification/read-all", params={"userId": 1}))
    assert read_all["message"] == "全部标记已读成功" and read_all["data"] is True

    # 角色 CRUD + 批量删除
    role_id = _envelope(admin_client.post(
        "/api/admin/oa/role", json={"name": "OA测试角色", "description": "desc", "permissionIds": []}
    ))["data"]
    assert isinstance(role_id, int) and role_id > 0
    try:
        updated = _envelope(admin_client.put(
            f"/api/admin/oa/role/{role_id}",
            json={"name": "OA测试角色2", "description": "d2", "permissionIds": []},
        ))
        assert updated["message"] == "success"
        assert updated["data"]["name"] == "OA测试角色2"
    finally:
        deleted = _envelope(admin_client.delete(f"/api/admin/oa/role/{role_id}"))
        assert deleted["message"] == "角色删除成功" and deleted["data"] is True
    batch = _envelope(admin_client.delete("/api/admin/oa/role/batch-delete", json=[999999]))
    assert batch["message"] == "批量删除成功" and batch["data"] == 0

    # 权限 CRUD
    perm_id = _envelope(admin_client.post(
        "/api/admin/oa/role/permission",
        json={"name": "OA测试权限", "code": "oa:test:perm", "description": "desc"},
    ))["data"]
    assert isinstance(perm_id, int) and perm_id > 0
    try:
        updated = _envelope(admin_client.put(
            f"/api/admin/oa/role/permission/{perm_id}",
            json={"name": "OA测试权限2", "code": "oa:test:perm2"},
        ))
        assert updated["message"] == "权限更新成功" and updated["data"] is True
    finally:
        deleted = _envelope(admin_client.delete(f"/api/admin/oa/role/permission/{perm_id}"))
        assert deleted["message"] == "权限删除成功" and deleted["data"] is True


@pytest.mark.module(MODULE)
@pytest.mark.p1
def test_oa_merchant_endpoints(merchant_client):
    """商家端全部 52 个端点成功/固定 stub 响应。"""
    # 统计与导出
    for path in (
        "/api/merchant/oa/stats/overview",
        "/api/merchant/oa/stats/approvals",
        "/api/merchant/oa/stats/tasks",
        "/api/merchant/oa/stats/meetings",
    ):
        resp = merchant_client.get(path)
        assert resp.status_code == 200, path
        body = _envelope(resp)
        assert body["message"] == "success" and body["data"] == {}

    for path in (
        "/api/merchant/oa/stats/export/approvals",
        "/api/merchant/oa/stats/export/tasks",
        "/api/merchant/oa/stats/export/meetings",
        "/api/merchant/oa/stats/export/comprehensive",
    ):
        resp = merchant_client.get(path)
        assert resp.status_code == 200, path
        assert "application/octet-stream" in (resp.headers.get("content-type") or "")
        assert resp.content == b""

    dashboard = _envelope(merchant_client.get("/api/merchant/oa/stats/dashboard"))
    assert dashboard["data"] == {"pendingApprovals": 0, "myTasks": 0, "unreadReminders": 0, "myMaterials": 0}

    # 审批
    body = _envelope(merchant_client.post("/api/merchant/oa/approvals", json={}))
    assert body["message"] == "创建审批成功" and body["data"] == 0
    for path in (
        "/api/merchant/oa/approvals",
        "/api/merchant/oa/approvals/my",
        "/api/merchant/oa/approvals/pending",
    ):
        body = _envelope(merchant_client.get(path))
        assert body["message"] == "success" and body["data"] == [], path
    detail = _envelope(merchant_client.get("/api/merchant/oa/approvals/1"))
    assert detail["message"] == "success" and detail["data"] is None
    for path, message in (
        ("/api/merchant/oa/approvals/1/approve", "审批通过"),
        ("/api/merchant/oa/approvals/1/reject", "审批拒绝"),
        ("/api/merchant/oa/approvals/1/withdraw", "撤回审批"),
    ):
        body = _envelope(merchant_client.post(path, json={"comment": "ok", "reason": "test"}))
        assert body["message"] == message and body["data"] is False, path

    # 公文
    body = _envelope(merchant_client.post("/api/merchant/oa/documents", json={}))
    assert body["message"] == "创建公文成功" and body["data"] is None
    for path in ("/api/merchant/oa/documents", "/api/merchant/oa/documents/my"):
        body = _envelope(merchant_client.get(path))
        assert body["message"] == "success" and body["data"] == [], path
    body = _envelope(merchant_client.get("/api/merchant/oa/documents/1"))
    assert body["message"] == "success" and body["data"] is None
    for method, path, expected_message in (
        ("put", "/api/merchant/oa/documents/1", "更新公文成功"),
        ("delete", "/api/merchant/oa/documents/1", "删除公文成功"),
        ("post", "/api/merchant/oa/documents/1/publish", "发布公文成功"),
        ("post", "/api/merchant/oa/documents/1/read", "阅读成功"),
    ):
        kwargs = {"json": {}} if method in ("post", "put") else {}
        body = _envelope(getattr(merchant_client, method)(path, **kwargs))
        assert body["message"] == expected_message and body["data"] is False, path

    # 会议
    body = _envelope(merchant_client.post("/api/merchant/oa/meetings", json={}))
    assert body["message"] == "创建会议成功" and body["data"] == 0
    for path in ("/api/merchant/oa/meetings", "/api/merchant/oa/meetings/my"):
        body = _envelope(merchant_client.get(path))
        assert body["message"] == "success" and body["data"] == [], path
    body = _envelope(merchant_client.get("/api/merchant/oa/meetings/1"))
    assert body["message"] == "success" and body["data"] is None
    for method, path, kwargs, expected_message in (
        ("put", "/api/merchant/oa/meetings/1", {"json": {}}, "更新会议成功"),
        ("delete", "/api/merchant/oa/meetings/1", {}, "取消会议成功"),
        ("post", "/api/merchant/oa/meetings/1/minutes", {"json": {"content": "纪要"}}, "添加纪要成功"),
    ):
        body = _envelope(getattr(merchant_client, method)(path, **kwargs))
        assert body["message"] == expected_message and body["data"] is False, path

    # 任务
    body = _envelope(merchant_client.post("/api/merchant/oa/tasks", json={}))
    assert body["message"] == "创建任务成功" and body["data"] == 0
    for path in ("/api/merchant/oa/tasks", "/api/merchant/oa/tasks/my"):
        body = _envelope(merchant_client.get(path))
        assert body["message"] == "success" and body["data"] == [], path
    body = _envelope(merchant_client.get("/api/merchant/oa/tasks/1"))
    assert body["message"] == "success" and body["data"] is None
    body = _envelope(merchant_client.put("/api/merchant/oa/tasks/1", json={}))
    assert body["message"] == "更新任务成功" and body["data"] is True
    body = _envelope(merchant_client.delete("/api/merchant/oa/tasks/1"))
    assert body["message"] == "取消任务成功" and body["data"] is False
    for path, kwargs, expected_message in (
        ("/api/merchant/oa/tasks/1/progress", {"json": {"progress": 50, "description": "half"}}, "更新进度成功"),
        ("/api/merchant/oa/tasks/1/complete", {}, "完成任务成功"),
    ):
        body = _envelope(merchant_client.post(path, **kwargs))
        assert body["message"] == expected_message and body["data"] is False, path

    # 资料
    upload = merchant_client.post(
        "/api/merchant/oa/materials/upload",
        files={"file": ("test.txt", b"hello", "text/plain")},
        data={"title": "测试资料"},
    )
    assert upload.status_code == 200
    upload_body = _envelope(upload)
    assert upload_body["message"] == "上传资料成功" and upload_body["data"] == 0
    for path in ("/api/merchant/oa/materials", "/api/merchant/oa/materials?keyword=abc", "/api/merchant/oa/materials/my"):
        body = _envelope(merchant_client.get(path))
        assert body["message"] == "success" and body["data"] == [], path
    body = _envelope(merchant_client.get("/api/merchant/oa/materials/1"))
    assert body["message"] == "success" and body["data"] is None
    for method, path, kwargs, expected_message in (
        ("delete", "/api/merchant/oa/materials/1", {}, "删除资料成功"),
        ("post", "/api/merchant/oa/materials/1/download", {}, "下载成功"),
        ("put", "/api/merchant/oa/materials/1/permission", {"json": {"permission": "public"}}, "更新权限成功"),
    ):
        body = _envelope(getattr(merchant_client, method)(path, **kwargs))
        assert body["message"] == expected_message and body["data"] is False, path

    # 提醒
    body = _envelope(merchant_client.get("/api/merchant/oa/reminders", params={"type": "approval", "isRead": False, "limit": 20}))
    assert body["message"] == "success" and body["data"] == []
    body = _envelope(merchant_client.get("/api/merchant/oa/reminders/unread-count"))
    assert body["data"] == {"total": 0}
    body = _envelope(merchant_client.post("/api/merchant/oa/reminders/1/read"))
    assert body["message"] == "标记成功" and body["data"] is False
    body = _envelope(merchant_client.delete("/api/merchant/oa/reminders/read"))
    assert body["message"] == "清除成功" and body["data"] is False
    body = _envelope(merchant_client.post("/api/merchant/oa/reminders/test"))
    assert body["message"] == "测试提醒生成成功" and body["data"] is None
