package api_test

import (
	"context"
	"encoding/json"
	"testing"

	"golang.org/x/crypto/bcrypt"
	"petshop-go/internal/model"
)

func TestAuditEndpoints(t *testing.T) {
	router, repo := setup(t)
	seedAdminRepo(t, repo, "admin", "123456")
	hash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.MinCost)
	_ = repo.CreateUser(context.Background(), &model.User{Username: "用户一", Phone: "13412340001", Password: string(hash), Status: "active"})

	code, env := doJSON(t, router, "POST", "/api/auth/admin/login", "", map[string]string{"username": "admin", "password": "123456"})
	if code != 200 {
		t.Fatal("admin login")
	}
	var adminLogin struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &adminLogin)

	// page api-log
	code, env = doJSON(t, router, "GET", "/api/admin/audit/api-log/page?pageNum=1&pageSize=10", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("api-log page: %d %+v", code, env)
	}
	var pd map[string]any
	_ = json.Unmarshal(env.Data, &pd)
	if pd["pageNum"].(float64) != 1 || pd["pageSize"].(float64) != 10 || pd["pages"].(float64) != 0 {
		t.Fatalf("api-log page fields: %v", pd)
	}

	// stats null
	code, env = doJSON(t, router, "GET", "/api/admin/audit/api-log/stats", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || string(env.Data) != "null" {
		t.Fatalf("api-log stats: %d %+v", code, env)
	}
	// export empty list
	code, env = doJSON(t, router, "GET", "/api/admin/audit/api-log/export", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("api-log export: %d %+v", code, env)
	}
	var arr []any
	_ = json.Unmarshal(env.Data, &arr)
	if len(arr) != 0 {
		t.Fatalf("export not empty: %v", arr)
	}

	// dashboard overview
	code, env = doJSON(t, router, "GET", "/api/admin/audit/dashboard/overview", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("overview: %d %+v", code, env)
	}
	var ov map[string]any
	_ = json.Unmarshal(env.Data, &ov)
	for _, k := range []string{"operationLog", "loginLog", "apiLog", "securityAlert"} {
		if _, ok := ov[k]; !ok {
			t.Fatalf("overview missing %s", k)
		}
	}

	// dashboard stats no type
	code, env = doJSON(t, router, "GET", "/api/admin/audit/dashboard/stats", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("dash stats: %d %+v", code, env)
	}
	var ds map[string]any
	_ = json.Unmarshal(env.Data, &ds)
	for _, k := range []string{"operation", "login", "api", "alert"} {
		if _, ok := ds[k]; !ok {
			t.Fatalf("dash stats missing %s", k)
		}
	}
	// single type
	code, env = doJSON(t, router, "GET", "/api/admin/audit/dashboard/stats?type=login", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("dash stats login: %d %+v", code, env)
	}
	var ds2 map[string]any
	_ = json.Unmarshal(env.Data, &ds2)
	if _, ok := ds2["login"]; !ok {
		t.Fatalf("dash stats login missing login: %v", ds2)
	}
	if _, ok := ds2["operation"]; ok {
		t.Fatalf("dash stats login has operation: %v", ds2)
	}

	// ip-blacklist detail not found
	code, env = doJSON(t, router, "GET", "/api/admin/audit/ip-blacklist/999999", adminLogin.Token, nil)
	if code != 200 || env.Code != 500 || env.Message != "黑名单记录不存在" {
		t.Fatalf("ip detail: %d %+v", code, env)
	}
	// add
	code, env = doJSON(t, router, "POST", "/api/admin/audit/ip-blacklist", adminLogin.Token, map[string]any{"ipAddress": "10.0.0.99", "reason": "test"})
	if code != 200 || env.Code != 200 || env.Message != "添加成功" {
		t.Fatalf("ip add: %d %+v", code, env)
	}
	// toggle
	code, env = doJSON(t, router, "PUT", "/api/admin/audit/ip-blacklist/1/toggle?enabled=true", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "操作成功" {
		t.Fatalf("ip toggle: %d %+v", code, env)
	}
	// check ip
	code, env = doJSON(t, router, "GET", "/api/admin/audit/ip-blacklist/check/127.0.0.1", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || string(env.Data) != "false" {
		t.Fatalf("ip check: %d %+v", code, env)
	}

	// rate-limit detail not found
	code, env = doJSON(t, router, "GET", "/api/admin/audit/rate-limit-config/999999", adminLogin.Token, nil)
	if code != 200 || env.Code != 500 || env.Message != "限流配置不存在" {
		t.Fatalf("rl detail: %d %+v", code, env)
	}
	// create/update/delete/toggle/enabled
	code, env = doJSON(t, router, "POST", "/api/admin/audit/rate-limit-config", adminLogin.Token, map[string]any{"name": "t", "limit": 100, "window": 60})
	if code != 200 || env.Code != 200 || env.Message != "创建成功" {
		t.Fatalf("rl create: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "PUT", "/api/admin/audit/rate-limit-config/1", adminLogin.Token, map[string]any{"name": "updated"})
	if code != 200 || env.Code != 200 || env.Message != "更新成功" {
		t.Fatalf("rl update: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "DELETE", "/api/admin/audit/rate-limit-config/1", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "删除成功" {
		t.Fatalf("rl delete: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "PUT", "/api/admin/audit/rate-limit-config/1/toggle?enabled=true", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "操作成功" {
		t.Fatalf("rl toggle: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/admin/audit/rate-limit-config/enabled", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("rl enabled: %d %+v", code, env)
	}
	var rlArr []any
	_ = json.Unmarshal(env.Data, &rlArr)
	if len(rlArr) != 0 {
		t.Fatalf("rl enabled not empty: %v", rlArr)
	}

	// security alert detail not found
	code, env = doJSON(t, router, "GET", "/api/admin/audit/security-alert/999999", adminLogin.Token, nil)
	if code != 200 || env.Code != 500 || env.Message != "告警不存在" {
		t.Fatalf("sa detail: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/admin/audit/security-alert/handle/1?handleResult=handled", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "处理成功" {
		t.Fatalf("sa handle: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/admin/audit/security-alert/ignore/1", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "忽略成功" {
		t.Fatalf("sa ignore: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/admin/audit/security-alert", adminLogin.Token, map[string]any{"alertType": "test", "severity": "LOW"})
	if code != 200 || env.Code != 200 || env.Message != "创建成功" {
		t.Fatalf("sa create: %d %+v", code, env)
	}

	// non-admin (user) should be forbidden
	code, env = doJSON(t, router, "POST", "/api/auth/login", "", map[string]string{"phone": "13412340001", "password": "123456"})
	if code != 200 {
		t.Fatal("user login")
	}
	var userLogin struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &userLogin)
	code, env = doJSON(t, router, "GET", "/api/admin/audit/api-log/page", userLogin.Token, nil)
	if code != 403 || env.Code != 403 {
		t.Fatalf("audit user forbidden: %d %+v", code, env)
	}
}
