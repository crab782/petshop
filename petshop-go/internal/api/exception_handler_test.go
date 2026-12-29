package api_test

import (
	"context"
	"encoding/json"
	"testing"

	"petshop-go/internal/model"

	"golang.org/x/crypto/bcrypt"
)

func TestExceptionEndpoints(t *testing.T) {
	router, repo := setup(t)
	seedAdminRepo(t, repo, "admin", "123456")

	// seed a normal user for 403 checks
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

	code, env = doJSON(t, router, "POST", "/api/auth/login", "", map[string]string{"phone": "13412340001", "password": "123456"})
	if code != 200 {
		t.Fatal("user login")
	}
	var userLogin struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &userLogin)

	// admin-only audit-log: user gets 403
	code, env = doJSON(t, router, "GET", "/api/exception/audit-log/list", userLogin.Token, nil)
	if code != 403 || env.Code != 403 {
		t.Fatalf("audit-log user: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/exception/audit-log/list", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "success" {
		t.Fatalf("audit-log admin: %d %+v", code, env)
	}

	// list data has "list"
	code, env = doJSON(t, router, "GET", "/api/exception/list", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("list: %d %+v", code, env)
	}
	var listData map[string]any
	_ = json.Unmarshal(env.Data, &listData)
	if _, ok := listData["list"]; !ok {
		t.Fatalf("list missing list key: %v", listData)
	}

	// detail id=1 -> 500
	code, env = doJSON(t, router, "GET", "/api/exception/1", adminLogin.Token, nil)
	if code != 200 || env.Code != 500 || env.Message != "异常记录不存在" {
		t.Fatalf("detail: %d %+v", code, env)
	}

	// pending/overdue -> list
	for _, p := range []string{"/api/exception/pending", "/api/exception/overdue"} {
		code, env = doJSON(t, router, "GET", p, adminLogin.Token, nil)
		if code != 200 || env.Code != 200 {
			t.Fatalf("%s: %d %+v", p, code, env)
		}
		var arr []any
		if err := json.Unmarshal(env.Data, &arr); err != nil {
			t.Fatalf("%s data not list: %v", p, err)
		}
	}

	// statistics -> dict
	code, env = doJSON(t, router, "GET", "/api/exception/statistics", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("statistics: %d %+v", code, env)
	}
	var stats map[string]any
	_ = json.Unmarshal(env.Data, &stats)

	// progress -> dict
	code, env = doJSON(t, router, "GET", "/api/exception/1/progress", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("progress: %d %+v", code, env)
	}
	var prog map[string]any
	_ = json.Unmarshal(env.Data, &prog)

	// rules
	code, env = doJSON(t, router, "GET", "/api/exception/rule/1/versions", adminLogin.Token, nil)
	if code != 200 || env.Code != 500 || env.Message != "规则不存在" {
		t.Fatalf("versions: %d %+v", code, env)
	}
	for _, tc := range []struct{ method, path string }{
		{"POST", "/api/exception/rule"},
		{"POST", "/api/exception/rule/1/upgrade"},
	} {
		code, env = doJSON(t, router, tc.method, tc.path, adminLogin.Token, map[string]any{})
		if code != 200 || env.Code != 200 || string(env.Data) != "null" {
			t.Fatalf("%s %s: %d %+v", tc.method, tc.path, code, env)
		}
	}
	code, env = doJSON(t, router, "PUT", "/api/exception/rule", adminLogin.Token, map[string]any{})
	if code != 200 || env.Code != 500 || env.Message != "更新失败" {
		t.Fatalf("update rule: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "DELETE", "/api/exception/rule/1", adminLogin.Token, nil)
	if code != 200 || env.Code != 500 || env.Message != "删除失败" {
		t.Fatalf("delete rule: %d %+v", code, env)
	}

	// order
	code, env = doJSON(t, router, "GET", "/api/exception/order/statistics", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("order stats: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/exception/order/my-exceptions", userLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("my-exceptions: %d %+v", code, env)
	}
	var mine []any
	_ = json.Unmarshal(env.Data, &mine)

	// missing required params -> 500/400
	code, env = doJSON(t, router, "POST", "/api/exception/1/assign", adminLogin.Token, map[string]any{})
	if code != 200 && code != 400 && code != 500 {
		t.Fatalf("assign missing: %d", code)
	}
	if env.Code != 400 && env.Code != 500 {
		t.Fatalf("assign missing code: %+v", env)
	}
}
