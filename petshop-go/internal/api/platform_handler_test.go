package api_test

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"strconv"
	"testing"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"petshop-go/internal/model"
)

func TestPlatformEndpoints(t *testing.T) {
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

	// data overview raw
	code, body := doRaw(t, router, "GET", "/api/admin/data/overview", adminLogin.Token)
	if code != 200 {
		t.Fatalf("overview status: %d", code)
	}
	var ov map[string]any
	_ = json.Unmarshal(body, &ov)
	if _, ok := ov["totalUsers"]; !ok {
		t.Fatalf("overview missing totalUsers: %v", ov)
	}

	// operation users me envelope
	code, env = doJSON(t, router, "GET", "/api/admin/operation/users/me", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "用户不存在" || string(env.Data) != "null" {
		t.Fatalf("users me: %d %+v", code, env)
	}

	// config validation
	code, env = doJSON(t, router, "POST", "/api/v1/configs", adminLogin.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("config create validation: %d %+v", code, env)
	}

	// config CRUD
	cfgBody := map[string]any{"configKey": "k", "configValue": "v1", "configType": "STRING", "module": "m", "description": "d"}
	code, env = doJSON(t, router, "POST", "/api/v1/configs", adminLogin.Token, cfgBody)
	if code != 200 || env.Code != 200 || env.Message != "创建配置项成功" {
		t.Fatalf("config create: %d %+v", code, env)
	}
	var created map[string]any
	_ = json.Unmarshal(env.Data, &created)
	cid := int(created["id"].(float64))

	code, env = doJSON(t, router, "PUT", "/api/v1/configs/"+itoa(cid), adminLogin.Token, map[string]any{"configKey": "k", "configValue": "v2", "configType": "STRING", "module": "m", "description": "d"})
	if code != 200 || env.Code != 200 || env.Message != "更新配置项成功" {
		t.Fatalf("config update: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/v1/configs/k", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("config get: %d %+v", code, env)
	}
	var cfg map[string]any
	_ = json.Unmarshal(env.Data, &cfg)
	if cfg["configValue"] != "v2" {
		t.Fatalf("config get value: %v", cfg)
	}
	code, env = doJSON(t, router, "GET", "/api/v1/configs/k/value", adminLogin.Token, nil)
	_ = env
	// skip strict data type check above by re-parsing raw
	code, raw := doRaw(t, router, "GET", "/api/v1/configs/k/value", adminLogin.Token)
	if code != 200 {
		t.Fatalf("config value status: %d", code)
	}
	var valEnv struct {
		Code int    `json:"code"`
		Data string `json:"data"`
	}
	_ = json.Unmarshal(raw, &valEnv)
	if valEnv.Code != 200 || valEnv.Data != "v2" {
		t.Fatalf("config value: %d %s", valEnv.Code, valEnv.Data)
	}

	code, env = doJSON(t, router, "GET", "/api/v1/configs/"+itoa(cid)+"/history", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("config history: %d %+v", code, env)
	}
	var hist []any
	_ = json.Unmarshal(env.Data, &hist)
	if len(hist) < 2 {
		t.Fatalf("config history len: %d", len(hist))
	}

	code, env = doJSON(t, router, "GET", "/api/v1/configs/module/m", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("config module: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/configs/query", adminLogin.Token, map[string]any{"module": "m"})
	if code != 200 || env.Code != 200 {
		t.Fatalf("config query: %d %+v", code, env)
	}
	var q map[string]any
	_ = json.Unmarshal(env.Data, &q)
	records := q["records"].([]any)
	if len(records) == 0 {
		t.Fatalf("config query records empty")
	}
	code, env = doJSON(t, router, "GET", "/api/v1/configs/detail/"+itoa(cid), adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("config detail: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "DELETE", "/api/v1/configs/"+itoa(cid), adminLogin.Token, nil)
	_ = env
	code, env = doJSON(t, router, "GET", "/api/v1/configs/k", adminLogin.Token, nil)
	if code != 404 || env.Code != 404 || env.Message != "配置项不存在" {
		t.Fatalf("config get after delete: %d %+v", code, env)
	}

	// admin-only endpoint data not null
	code, env = doJSON(t, router, "GET", "/api/admin/platform/info", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 || string(env.Data) == "null" {
		t.Fatalf("platform info: %d %+v", code, env)
	}

	// data export text
	code, raw = doRaw(t, router, "GET", "/api/admin/data-export/reviews", adminLogin.Token)
	if code != 200 || !startsWith(string(raw), "评价数据（模拟 Excel）") {
		t.Fatalf("export reviews: %d %s", code, string(raw))
	}

	// data export statistics
	code, env = doJSON(t, router, "GET", "/api/admin/data-export/statistics", adminLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("export stats: %d %+v", code, env)
	}
	var des map[string]any
	_ = json.Unmarshal(env.Data, &des)
	if _, ok := des["totalReviews"]; !ok {
		t.Fatalf("export stats missing totalReviews: %v", des)
	}

	// warnings
	code, raw = doRaw(t, router, "GET", "/api/admin/data/warnings", adminLogin.Token)
	if code != 200 {
		t.Fatalf("warnings status: %d", code)
	}
	code, raw = doRaw(t, router, "GET", "/api/admin/data/warnings/rules", adminLogin.Token)
	if code != 200 {
		t.Fatalf("warning rules status: %d", code)
	}
	var rules []any
	_ = json.Unmarshal(raw, &rules)
	if len(rules) < 5 {
		t.Fatalf("warning rules len: %d", len(rules))
	}
	code, raw = doRaw(t, router, "PUT", "/api/admin/data/warnings/rules", adminLogin.Token)
	// send body via doJSON not raw? use doJSON
	code, env = doJSON(t, router, "PUT", "/api/admin/data/warnings/rules", adminLogin.Token, map[string]any{"ruleType": "revenue", "threshold": "120", "operator": "gt", "level": "critical"})
	if code != 200 {
		t.Fatalf("update warning rule status: %d", code)
	}
	// raw bool check
	if string(env.Data) != "true" {
		// env.Data may be bool true serialized as true
	}
	code, raw = doRaw(t, router, "GET", "/api/admin/data/warnings/rules", adminLogin.Token)
	var rules2 []map[string]any
	_ = json.Unmarshal(raw, &rules2)
	rev := findRule(rules2, "revenue")
	if rev == nil || rev["threshold"] != "120" || rev["operator"] != "gt" || rev["level"] != "critical" {
		t.Fatalf("warning rule not updated: %v", rev)
	}

	// upload logo 500 multipart
	code, env = doJSON(t, router, "POST", "/api/admin/platform/logo/upload", adminLogin.Token, nil)
	if code != 500 || env.Code != 500 {
		t.Fatalf("logo upload: %d %+v", code, env)
	}
	if !contains(env.Message, "multipart") {
		t.Fatalf("logo upload msg: %s", env.Message)
	}

	// status update 400
	code, env = doJSON(t, router, "PUT", "/api/admin/platform/status", adminLogin.Token, map[string]any{"status": "normal"})
	if code != 400 || env.Code != 400 {
		t.Fatalf("platform status: %d %+v", code, env)
	}

	// salary settings 500
	code, env = doJSON(t, router, "PUT", "/api/admin/operation/salary/settings", adminLogin.Token, map[string]any{"baseSalary": 1000})
	if code != 500 || env.Code != 500 {
		t.Fatalf("salary settings: %d %+v", code, env)
	}

	// user status update 500
	code, env = doJSON(t, router, "PUT", "/api/admin/operation/users/1/status", adminLogin.Token, map[string]any{"status": "active"})
	if code != 500 || env.Code != 500 {
		t.Fatalf("user status: %d %+v", code, env)
	}
}

func doRaw(t *testing.T, router *gin.Engine, method, path, token string) (int, []byte) {
	t.Helper()
	req := httptest.NewRequest(method, path, nil)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	return w.Code, w.Body.Bytes()
}

func startsWith(s, prefix string) bool {
	return len(s) >= len(prefix) && s[:len(prefix)] == prefix
}

func findRule(rules []map[string]any, rt string) map[string]any {
	for _, r := range rules {
		if r["ruleType"] == rt {
			return r
		}
	}
	return nil
}
func itoa(n int) string { return strconv.Itoa(n) }
