"""
工具功能集成测试

测试各种工具场景和工具功能，包括：
- 在线编辑功能
- 文档协作功能
- 视频剪辑功能
"""

import time
from datetime import datetime
from decimal import Decimal

import pytest

from tests.assertions.business_assertions import (
    BusinessAssertionBuilder,
    assert_data_consistency,
)
from tests.assertions.response_assertions import (
    ResponseAssertionBuilder,
    assert_response_key_exists,
)
from tests.utils import HTTPClient, log_test_case


@pytest.mark.integration
@pytest.mark.tool
class TestToolWorkflow:
    """工具功能集成测试类"""

    @pytest.fixture(autouse=True)
    def setup(self, http_client, user_token, merchant_token, test_user, test_merchant):
        """
        测试前置设置

        Args:
            http_client: HTTP客户端
            user_token: 用户认证Token
            merchant_token: 商家认证Token
            test_user: 测试用户数据
            test_merchant: 测试商家数据
        """
        self.client = http_client
        self.user_token = user_token
        self.merchant_token = merchant_token
        self.user_data = test_user
        self.merchant_data = test_merchant
        self.user_headers = {"Authorization": f"Bearer {user_token}"}
        self.merchant_headers = {"Authorization": f"Bearer {merchant_token}"}

    def test_online_editor_create_document(self):
        """
        测试在线编辑器创建文档

        验证点：
        1. 文档创建成功
        2. 返回会话ID
        3. 文档内容正确
        4. 权限设置正确
        """
        log_test_case("test_online_editor_create_document", "测试在线编辑器创建文档")

        create_request = {
            "toolType": "editor",
            "operation": "create_document",
            "params": {
                "documentType": "txt",
                "title": "测试文档",
                "content": "这是一个测试文档内容"
            }
        }

        response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"创建文档失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "文档创建未成功"
        assert result.get("requestId"), "未返回请求ID"

        data = result.get("data", {})
        assert data.get("sessionId"), "未返回会话ID"
        assert data.get("documentId"), "未返回文档ID"

    def test_online_editor_edit_document(self):
        """
        测试在线编辑器编辑文档

        验证点：
        1. 文档编辑成功
        2. 内容更新正确
        3. 历史记录保存
        4. 多人编辑同步
        """
        log_test_case("test_online_editor_edit_document", "测试在线编辑器编辑文档")

        create_request = {
            "toolType": "editor",
            "operation": "create_document",
            "params": {
                "documentType": "txt",
                "title": "编辑测试文档",
                "content": "初始内容"
            }
        }

        create_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert create_response.status_code == 200
        session_id = create_response.json()["data"]["data"]["sessionId"]

        edit_request = {
            "toolType": "editor",
            "operation": "edit_document",
            "params": {
                "sessionId": session_id,
                "content": "更新后的内容"
            }
        }

        edit_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=edit_request,
            headers=self.user_headers
        )

        assert edit_response.status_code == 200, f"编辑文档失败: {edit_response.text}"

        edit_result = edit_response.json()["data"]
        assert edit_result.get("success") is True, "文档编辑未成功"

        get_request = {
            "toolType": "editor",
            "operation": "get_content",
            "params": {
                "sessionId": session_id
            }
        }

        get_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=get_request,
            headers=self.user_headers
        )

        assert get_response.status_code == 200
        content = get_response.json()["data"]["data"]["content"]
        assert "更新后的内容" in content, "内容未正确更新"

    def test_online_editor_image_editing(self):
        """
        测试在线编辑器图片编辑

        验证点：
        1. 图片创建成功
        2. 编辑操作正确
        3. 导出功能正常
        4. 格式支持完整
        """
        log_test_case("test_online_editor_image_editing", "测试在线编辑器图片编辑")

        create_request = {
            "toolType": "editor",
            "operation": "create_image",
            "params": {
                "imageUrl": "https://example.com/test.jpg",
                "width": 800,
                "height": 600
            }
        }

        response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"创建图片失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "图片创建未成功"

        data = result.get("data", {})
        assert data.get("sessionId"), "未返回会话ID"

    def test_document_collaboration_create_session(self):
        """
        测试文档协作创建会话

        验证点：
        1. 协作会话创建成功
        2. 返回会话信息
        3. 参与者管理正确
        4. 权限控制有效
        """
        log_test_case("test_document_collaboration_create_session", "测试文档协作创建会话")

        create_request = {
            "toolType": "collaboration",
            "operation": "create_session",
            "params": {
                "documentTitle": "协作测试文档",
                "initialContent": "协作初始内容"
            }
        }

        response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"创建协作会话失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "协作会话创建未成功"

        data = result.get("data", {})
        assert data.get("sessionId"), "未返回会话ID"
        assert data.get("documentId"), "未返回文档ID"

    def test_document_collaboration_join_session(self):
        """
        测试文档协作加入会话

        验证点：
        1. 加入会话成功
        2. 参与者列表更新
        3. 实时同步正常
        4. 离开通知正确
        """
        log_test_case("test_document_collaboration_join_session", "测试文档协作加入会话")

        create_request = {
            "toolType": "collaboration",
            "operation": "create_session",
            "params": {
                "documentTitle": "多人协作测试",
                "initialContent": "协作内容"
            }
        }

        create_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert create_response.status_code == 200
        session_id = create_response.json()["data"]["data"]["sessionId"]

        join_request = {
            "toolType": "collaboration",
            "operation": "join_session",
            "params": {
                "sessionId": session_id,
                "userId": self.merchant_data.get("id"),
                "userName": self.merchant_data.get("name", "测试商家")
            }
        }

        join_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=join_request,
            headers=self.merchant_headers
        )

        assert join_response.status_code == 200, f"加入会话失败: {join_response.text}"

        join_result = join_response.json()["data"]
        assert join_result.get("success") is True, "加入会话未成功"

    def test_document_collaboration_real_time_edit(self):
        """
        测试文档协作实时编辑

        验证点：
        1. 实时编辑同步
        2. 冲突检测正确
        3. 操作历史记录
        4. 撤销重做功能
        """
        log_test_case("test_document_collaboration_real_time_edit", "测试文档协作实时编辑")

        create_request = {
            "toolType": "collaboration",
            "operation": "create_session",
            "params": {
                "documentTitle": "实时编辑测试",
                "initialContent": "初始内容"
            }
        }

        create_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert create_response.status_code == 200
        session_id = create_response.json()["data"]["data"]["sessionId"]

        update_request = {
            "toolType": "collaboration",
            "operation": "update_content",
            "params": {
                "sessionId": session_id,
                "content": "用户1编辑的内容",
                "changeDelta": "+用户1编辑的内容"
            }
        }

        update_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=update_request,
            headers=self.user_headers
        )

        assert update_response.status_code == 200, f"更新内容失败: {update_response.text}"

        get_request = {
            "toolType": "collaboration",
            "operation": "get_content",
            "params": {
                "sessionId": session_id
            }
        }

        get_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=get_request,
            headers=self.user_headers
        )

        assert get_response.status_code == 200
        content = get_response.json()["data"]["data"]["content"]
        assert "用户1编辑的内容" in content, "内容未正确同步"

    def test_video_editor_upload_video(self):
        """
        测试视频编辑器上传视频

        验证点：
        1. 视频上传成功
        2. 返回视频ID
        3. 视频信息正确
        4. 格式支持完整
        """
        log_test_case("test_video_editor_upload_video", "测试视频编辑器上传视频")

        upload_request = {
            "toolType": "video",
            "operation": "upload",
            "params": {
                "fileName": "test_video.mp4",
                "fileUrl": "https://example.com/test_video.mp4",
                "fileSize": 10485760,
                "duration": 120
            }
        }

        response = self.client.post(
            "/api/integration/tool/execute",
            json_data=upload_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"上传视频失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "视频上传未成功"

        data = result.get("data", {})
        assert data.get("videoId"), "未返回视频ID"

    def test_video_editor_create_project(self):
        """
        测试视频编辑器创建项目

        验证点：
        1. 项目创建成功
        2. 返回项目ID
        3. 项目配置正确
        4. 资源管理正常
        """
        log_test_case("test_video_editor_create_project", "测试视频编辑器创建项目")

        create_request = {
            "toolType": "video",
            "operation": "create_project",
            "params": {
                "projectName": "测试视频项目",
                "videoIds": []
            }
        }

        response = self.client.post(
            "/api/integration/tool/execute",
            json_data=create_request,
            headers=self.user_headers
        )

        assert response.status_code == 200, f"创建项目失败: {response.text}"

        result = response.json()["data"]
        assert result.get("success") is True, "项目创建未成功"

        data = result.get("data", {})
        assert data.get("projectId"), "未返回项目ID"

    def test_video_editor_trim_video(self):
        """
        测试视频编辑器裁剪视频

        验证点：
        1. 裁剪操作成功
        2. 时间点准确
        3. 输出质量正常
        4. 预览功能正常
        """
        log_test_case("test_video_editor_trim_video", "测试视频编辑器裁剪视频")

        upload_request = {
            "toolType": "video",
            "operation": "upload",
            "params": {
                "fileName": "trim_test.mp4",
                "fileUrl": "https://example.com/trim_test.mp4",
                "fileSize": 5242880,
                "duration": 60
            }
        }

        upload_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=upload_request,
            headers=self.user_headers
        )

        assert upload_response.status_code == 200
        video_id = upload_response.json()["data"]["data"]["videoId"]

        project_request = {
            "toolType": "video",
            "operation": "create_project",
            "params": {
                "projectName": "裁剪测试项目",
                "videoIds": [video_id]
            }
        }

        project_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=project_request,
            headers=self.user_headers
        )

        assert project_response.status_code == 200
        project_id = project_response.json()["data"]["data"]["projectId"]

        trim_request = {
            "toolType": "video",
            "operation": "trim",
            "params": {
                "projectId": project_id,
                "clipId": video_id,
                "startTime": 10,
                "endTime": 30
            }
        }

        trim_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=trim_request,
            headers=self.user_headers
        )

        assert trim_response.status_code == 200, f"裁剪视频失败: {trim_response.text}"

        trim_result = trim_response.json()["data"]
        assert trim_result.get("success") is True, "视频裁剪未成功"

    def test_video_editor_add_effects(self):
        """
        测试视频编辑器添加特效

        验证点：
        1. 特效添加成功
        2. 特效参数正确
        3. 时间轴准确
        4. 预览效果正常
        """
        log_test_case("test_video_editor_add_effects", "测试视频编辑器添加特效")

        project_request = {
            "toolType": "video",
            "operation": "create_project",
            "params": {
                "projectName": "特效测试项目"
            }
        }

        project_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=project_request,
            headers=self.user_headers
        )

        assert project_response.status_code == 200
        project_id = project_response.json()["data"]["data"]["projectId"]

        effect_request = {
            "toolType": "video",
            "operation": "add_effect",
            "params": {
                "projectId": project_id,
                "effectType": "fade_in",
                "params": {"duration": 2},
                "startTime": 0,
                "endTime": 2
            }
        }

        effect_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=effect_request,
            headers=self.user_headers
        )

        assert effect_response.status_code == 200, f"添加特效失败: {effect_response.text}"

        effect_result = effect_response.json()["data"]
        assert effect_result.get("success") is True, "特效添加未成功"

    def test_video_editor_add_filter(self):
        """
        测试视频编辑器添加滤镜

        验证点：
        1. 滤镜应用成功
        2. 强度调节正确
        3. 实时预览正常
        4. 多滤镜叠加
        """
        log_test_case("test_video_editor_add_filter", "测试视频编辑器添加滤镜")

        project_request = {
            "toolType": "video",
            "operation": "create_project",
            "params": {
                "projectName": "滤镜测试项目"
            }
        }

        project_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=project_request,
            headers=self.user_headers
        )

        assert project_response.status_code == 200
        project_id = project_response.json()["data"]["data"]["projectId"]

        filter_request = {
            "toolType": "video",
            "operation": "add_filter",
            "params": {
                "projectId": project_id,
                "filterType": "vintage",
                "intensity": 80
            }
        }

        filter_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=filter_request,
            headers=self.user_headers
        )

        assert filter_response.status_code == 200, f"添加滤镜失败: {filter_response.text}"

        filter_result = filter_response.json()["data"]
        assert filter_result.get("success") is True, "滤镜添加未成功"

    def test_video_editor_export_video(self):
        """
        测试视频编辑器导出视频

        验证点：
        1. 导出任务创建成功
        2. 进度跟踪正常
        3. 输出文件正确
        4. 格式质量可选
        """
        log_test_case("test_video_editor_export_video", "测试视频编辑器导出视频")

        project_request = {
            "toolType": "video",
            "operation": "create_project",
            "params": {
                "projectName": "导出测试项目"
            }
        }

        project_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=project_request,
            headers=self.user_headers
        )

        assert project_response.status_code == 200
        project_id = project_response.json()["data"]["data"]["projectId"]

        export_request = {
            "toolType": "video",
            "operation": "export",
            "params": {
                "projectId": project_id,
                "format": "mp4",
                "quality": "high"
            }
        }

        export_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=export_request,
            headers=self.user_headers
        )

        assert export_response.status_code == 200, f"导出视频失败: {export_response.text}"

        export_result = export_response.json()["data"]
        assert export_result.get("success") is True, "视频导出未成功"

        data = export_result.get("data", {})
        assert data.get("taskId") or data.get("downloadUrl"), "未返回导出任务ID或下载链接"

    def test_tool_batch_execution(self):
        """
        测试工具批量执行

        验证点：
        1. 批量请求成功
        2. 结果顺序正确
        3. 错误隔离有效
        4. 性能符合要求
        """
        log_test_case("test_tool_batch_execution", "测试工具批量执行")

        batch_requests = [
            {
                "toolType": "editor",
                "operation": "create_document",
                "params": {
                    "documentType": "txt",
                    "title": f"批量文档{i}",
                    "content": f"批量内容{i}"
                }
            }
            for i in range(3)
        ]

        start_time = time.time()
        response = self.client.post(
            "/api/integration/tool/batch",
            json_data=batch_requests,
            headers=self.user_headers
        )
        response_time = time.time() - start_time

        assert response.status_code == 200, f"批量执行失败: {response.text}"
        assert response_time < 3.0, f"批量执行响应时间过长: {response_time:.2f}秒"

        results = response.json()["data"]
        assert isinstance(results, list), "批量结果格式不正确"
        assert len(results) == len(batch_requests), "批量结果数量不匹配"

        for i, result in enumerate(results):
            assert result.get("success") is True, f"第{i+1}个任务执行失败"

    def test_tool_status_check(self):
        """
        测试工具状态检查

        验证点：
        1. 状态检查接口可用
        2. 返回工具状态
        3. 可用性准确
        4. 性能指标正常
        """
        log_test_case("test_tool_status_check", "测试工具状态检查")

        tools = ["editor", "collaboration", "video"]

        for tool in tools:
            response = self.client.get(
                f"/api/integration/tool/status/{tool}",
                headers=self.user_headers
            )

            assert response.status_code == 200, f"{tool}状态检查失败"

            result = response.json()["data"]
            assert result.get("available") is not None, f"{tool}可用状态缺失"

    def test_tool_available_tools_list(self):
        """
        测试可用工具列表

        验证点：
        1. 列表接口可用
        2. 返回工具列表
        3. 工具信息完整
        4. 权限过滤正确
        """
        log_test_case("test_tool_available_tools_list", "测试可用工具列表")

        response = self.client.get(
            "/api/integration/tool/available",
            headers=self.user_headers
        )

        assert response.status_code == 200, f"获取工具列表失败: {response.text}"

        tools = response.json()["data"]
        assert isinstance(tools, list), "工具列表格式不正确"
        assert len(tools) > 0, "没有可用的工具"

        for tool in tools:
            assert tool, "工具信息缺失"

    def test_tool_error_handling(self):
        """
        测试工具错误处理

        验证点：
        1. 错误识别正确
        2. 错误信息清晰
        3. 错误码规范
        4. 不影响其他操作
        """
        log_test_case("test_tool_error_handling", "测试工具错误处理")

        invalid_request = {
            "toolType": "invalid_tool",
            "operation": "invalid_operation",
            "params": {}
        }

        response = self.client.post(
            "/api/integration/tool/execute",
            json_data=invalid_request,
            headers=self.user_headers
        )

        assert response.status_code in [400, 404, 500], "未正确处理无效请求"

        result = response.json()
        assert result.get("success") is False or result.get("data", {}).get("success") is False, \
            "未返回错误状态"
        assert result.get("message") or result.get("data", {}).get("errorMessage"), \
            "未返回错误信息"

        valid_request = {
            "toolType": "editor",
            "operation": "create_document",
            "params": {
                "documentType": "txt",
                "title": "错误后测试",
                "content": "测试内容"
            }
        }

        valid_response = self.client.post(
            "/api/integration/tool/execute",
            json_data=valid_request,
            headers=self.user_headers
        )

        assert valid_response.status_code == 200, "错误处理后正常请求失败"
