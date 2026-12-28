from clients.http_client import HttpClient

LOGIN_PATHS = {
    "user": "/api/auth/login",
    "merchant": "/api/auth/merchant/login",
    "admin": "/api/auth/admin/login",
}


class AuthClient:
    def __init__(self, http: HttpClient):
        self.http = http

    def login(self, username, password, user_type="user"):
        path = LOGIN_PATHS.get(user_type, "/api/auth/login")
        payload = {"username": username, "password": password}
        resp = self.http.post(path, json=payload)
        token = None
        try:
            body = resp.json()
            token = body.get("data", {}).get("token") if isinstance(body, dict) else None
        except ValueError:
            token = None
        return resp, token

    def login_user(self, username, password):
        return self.login(username, password, "user")

    def login_merchant(self, username, password):
        return self.login(username, password, "merchant")

    def login_admin(self, username, password):
        return self.login(username, password, "admin")
