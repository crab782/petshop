import json
import logging
from typing import Any, Dict, Optional
from urllib.parse import urljoin

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from config.settings import BASE_URL, TEST_TIMEOUT, MASK_SENSITIVE

logger = logging.getLogger("tests-api.http")

SENSITIVE_KEYS = {"password", "token", "authorization", "secret", "api_key", "apikey"}


def _mask_value(value):
    if not MASK_SENSITIVE:
        return value
    if isinstance(value, dict):
        return {k: ("***" if k.lower() in SENSITIVE_KEYS else _mask_value(v)) for k, v in value.items()}
    if isinstance(value, list):
        return [_mask_value(v) for v in value]
    return value


class HttpClient:
    def __init__(self, base_url: str = None, timeout: int = None):
        self.base_url = (base_url or BASE_URL).rstrip("/")
        self.timeout = timeout or TEST_TIMEOUT
        self.session = requests.Session()
        retry = Retry(total=2, backoff_factor=0.5, status_forcelist=[429, 502, 503, 504])
        adapter = HTTPAdapter(max_retries=retry)
        self.session.mount("http://", adapter)
        self.session.mount("https://", adapter)
        self._token: Optional[str] = None
        self._headers: Dict[str, str] = {}

    def set_token(self, token: Optional[str]):
        self._token = token
        if token:
            self._headers["Authorization"] = f"Bearer {token}"
        else:
            self._headers.pop("Authorization", None)

    def set_headers(self, headers: Optional[Dict[str, str]]):
        if headers:
            self._headers.update(headers)

    def _build_url(self, endpoint: str) -> str:
        if endpoint.startswith("http://") or endpoint.startswith("https://"):
            return endpoint
        return urljoin(self.base_url + "/", endpoint.lstrip("/"))

    def _request(self, method, endpoint, **kwargs):
        url = self._build_url(endpoint)
        headers = dict(self._headers)
        if "headers" in kwargs and kwargs["headers"]:
            headers.update(kwargs.pop("headers"))
        kwargs["headers"] = headers
        kwargs.setdefault("timeout", self.timeout)
        logger.info("%s %s params=%s", method, url, _mask_value(kwargs.get("params")))
        if "json" in kwargs:
            logger.debug("body=%s", _mask_value(kwargs["json"]))
        if "data" in kwargs:
            logger.debug("data=%s", _mask_value(kwargs["data"]))
        response = self.session.request(method, url, **kwargs)
        logger.info("response %s %s", response.status_code, method)
        if response.status_code >= 400:
            try:
                logger.debug("error_body=%s", _mask_value(response.json()))
            except ValueError:
                logger.debug("error_body=%s", response.text[:500])
        return response

    def get(self, endpoint, params=None, **kwargs):
        return self._request("GET", endpoint, params=params, **kwargs)

    def post(self, endpoint, json=None, data=None, files=None, **kwargs):
        kw = {}
        if json is not None:
            kw["json"] = json
        if data is not None:
            kw["data"] = data
        if files is not None:
            kw["files"] = files
        kw.update(kwargs)
        return self._request("POST", endpoint, **kw)

    def put(self, endpoint, json=None, data=None, files=None, **kwargs):
        kw = {}
        if json is not None:
            kw["json"] = json
        if data is not None:
            kw["data"] = data
        if files is not None:
            kw["files"] = files
        kw.update(kwargs)
        return self._request("PUT", endpoint, **kw)

    def patch(self, endpoint, json=None, data=None, files=None, **kwargs):
        kw = {}
        if json is not None:
            kw["json"] = json
        if data is not None:
            kw["data"] = data
        if files is not None:
            kw["files"] = files
        kw.update(kwargs)
        return self._request("PATCH", endpoint, **kw)

    def delete(self, endpoint, params=None, json=None, **kwargs):
        kw = {}
        if params is not None:
            kw["params"] = params
        if json is not None:
            kw["json"] = json
        kw.update(kwargs)
        return self._request("DELETE", endpoint, **kw)

    def close(self):
        self.session.close()
