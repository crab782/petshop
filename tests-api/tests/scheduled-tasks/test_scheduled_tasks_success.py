import pytest

MODULE = "scheduled-tasks"


@pytest.mark.module(MODULE)
def test_no_http_endpoints():
    pytest.skip("scheduled-tasks 模块没有 HTTP 接口，接口级测试不适用")
