package api_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"petshop-go/internal/model"
	"petshop-go/internal/repository/memrepo"

	"golang.org/x/crypto/bcrypt"
)

func seedAdminRepo(t *testing.T, repo *memrepo.Repo, username, password string) {
	t.Helper()
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	_ = repo.CreateAdmin(context.Background(), &model.Admin{Username: username, Password: string(hash)})
}

func TestMonitorEndpoints(t *testing.T) {
	router, repo := setup(t)
	seedAdminRepo(t, repo, "admin", "123456")

	// login admin
	code, env := doJSON(t, router, "POST", "/api/auth/admin/login", "", map[string]string{
		"username": "admin", "password": "123456",
	})
	if code != 200 {
		t.Fatalf("admin login: %d %s", code, string(env.Data))
	}
	var login struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &login)

	// GET endpoints
	for _, p := range []string{
		"/api/v1/monitoring/alerts/status/active",
		"/api/v1/monitoring/alerts/1",
		"/api/v1/monitoring/alerts/statistics",
		"/api/v1/monitoring/alerts/service/foo",
		"/api/v1/monitoring/alerts/level/high",
	} {
		code, env := doJSON(t, router, "GET", p, login.Token, nil)
		if code != 200 || env.Code != 200 || env.Message != "success" || !env.Success {
			t.Fatalf("GET %s: %d %+v", p, code, env)
		}
	}

	// create alert validation
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/alerts", login.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("create alert empty: %d %+v", code, env)
	}
	// create alert success
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/alerts", login.Token, map[string]any{
		"alertType": "service_health", "alertLevel": "warning", "title": "t",
	})
	if code != 200 || env.Code != 200 || env.Message != "告警创建成功" || string(env.Data) != "0" {
		t.Fatalf("create alert: %d %+v", code, env)
	}

	// health
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/health", login.Token, map[string]any{})
	if code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("health empty: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/health", login.Token, map[string]any{
		"serviceName": "order-service", "checkType": "quick", "timeout": 5, "detailed": true,
	})
	if code != 200 || env.Message != "success" || string(env.Data) != "{}" {
		t.Fatalf("health: %d %+v", code, env)
	}

	// anomaly
	req := httptest.NewRequest(http.MethodPost, "/api/v1/monitoring/anomaly?metricType=cpu_usage&threshold=90", nil)
	req.Header.Set("Authorization", "Bearer "+login.Token)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	if w.Code != 200 {
		t.Fatalf("anomaly status: %d", w.Code)
	}

	// notify
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/alerts/1/notify", login.Token, nil)
	if code != 200 || env.Message != "通知发送失败" || string(env.Data) != "false" {
		t.Fatalf("notify: %d %+v", code, env)
	}

	// handle
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/alerts/1/handle?handlerId=1&handlerName=admin&handleRemark=checked&solution=restarted", login.Token, nil)
	if code != 200 || env.Message != "处理失败" || string(env.Data) != "false" {
		t.Fatalf("handle: %d %+v", code, env)
	}

	// ignore
	code, env = doJSON(t, router, "POST", "/api/v1/monitoring/alerts/1/ignore?handlerId=1&handlerName=admin&handleRemark=ignored", login.Token, nil)
	if code != 200 || env.Message != "忽略失败" || string(env.Data) != "false" {
		t.Fatalf("ignore: %d %+v", code, env)
	}
}
