import pytest

MODULE = "event"

ENDPOINTS = []


@pytest.mark.module(MODULE)
def test_no_http_endpoints():
    pytest.skip("event 模块没有 HTTP 接口")
