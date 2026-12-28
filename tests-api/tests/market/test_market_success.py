import pytest

MODULE = "market"


@pytest.mark.module(MODULE)
def test_no_http_endpoints():
    pytest.skip("market 模块没有 HTTP 接口，接口级测试不适用")
