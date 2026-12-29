package api_test

import (
	"context"
	"encoding/json"
	"testing"

	"golang.org/x/crypto/bcrypt"
	"petshop-go/internal/model"
)

func TestContentEndpoints(t *testing.T) {
	router, repo := setup(t)
	seedAdminRepo(t, repo, "admin", "123456")
	hash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.MinCost)
	_ = repo.CreateUser(context.Background(), &model.User{Username: "用户一", Phone: "13412340001", Password: string(hash), Status: "active"})
	mHash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.MinCost)
	_ = repo.CreateMerchant(context.Background(), &model.Merchant{Name: "商家一", Phone: "13912340001", Password: string(mHash), Status: "approved"})

	// login tokens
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

	code, env = doJSON(t, router, "POST", "/api/auth/merchant/login", "", map[string]string{"phone": "13912340001", "password": "123456"})
	if code != 200 {
		t.Fatal("merchant login")
	}
	var merchantLogin struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &merchantLogin)

	// KnowledgeArticle publish merchant success
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge/articles", merchantLogin.Token, map[string]string{"title": "t", "content": "c"})
	if code != 200 || env.Code != 200 || env.Message != "文章发布成功" || string(env.Data) != "null" {
		t.Fatalf("ka publish merchant: %d %+v", code, env)
	}
	// admin parse error
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge/articles", adminLogin.Token, map[string]string{"title": "t", "content": "c"})
	if code != 400 || env.Code != 400 || !(contains(env.Message, "For input string")) {
		t.Fatalf("ka publish admin: %d %+v", code, env)
	}
	// user forbidden
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge/articles", userLogin.Token, map[string]string{"title": "t", "content": "c"})
	if code != 403 || env.Code != 403 {
		t.Fatalf("ka publish user: %d %+v", code, env)
	}
	// missing body validation
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge/articles", merchantLogin.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("ka publish missing: %d %+v", code, env)
	}
	// search
	code, env = doJSON(t, router, "GET", "/api/v1/knowledge/articles/search", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("ka search: %d %+v", code, env)
	}
	var kaSearch map[string]any
	_ = json.Unmarshal(env.Data, &kaSearch)
	if kaSearch["records"] == nil {
		t.Fatalf("ka search records: %v", kaSearch)
	}
	// detail
	code, env = doJSON(t, router, "GET", "/api/v1/knowledge/articles/1", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "获取文章详情成功" || string(env.Data) != "null" {
		t.Fatalf("ka detail: %d %+v", code, env)
	}
	// like
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge/articles/1/like", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "点赞成功" {
		t.Fatalf("ka like: %d %+v", code, env)
	}
	// update admin parse error
	code, env = doJSON(t, router, "PUT", "/api/v1/knowledge/articles/1", adminLogin.Token, map[string]string{"title": "t", "content": "c"})
	if code != 400 || !contains(env.Message, "For input string") {
		t.Fatalf("ka update admin: %d %+v", code, env)
	}
	// delete user forbidden
	code, env = doJSON(t, router, "DELETE", "/api/v1/knowledge/articles/1", userLogin.Token, nil)
	if code != 403 || env.Code != 403 {
		t.Fatalf("ka delete user: %d %+v", code, env)
	}
	// delete merchant success
	code, env = doJSON(t, router, "DELETE", "/api/v1/knowledge/articles/1", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "文章删除成功" {
		t.Fatalf("ka delete merchant: %d %+v", code, env)
	}

	// KnowledgeBase
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge-base", merchantLogin.Token, map[string]string{"title": "t", "content": "c"})
	if code != 200 || env.Code != 200 || env.Message != "文章创建成功" {
		t.Fatalf("kb create: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge-base/1/submit", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "文章已提交审核" {
		t.Fatalf("kb submit: %d %+v", code, env)
	}
	// approve admin parse error
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge-base/1/approve", adminLogin.Token, nil)
	if code != 400 || !contains(env.Message, "For input string") {
		t.Fatalf("kb approve admin: %d %+v", code, env)
	}
	// approve merchant forbidden
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge-base/1/approve", merchantLogin.Token, nil)
	if code != 403 || env.Code != 403 {
		t.Fatalf("kb approve merchant: %d %+v", code, env)
	}
	// reject admin parse error
	code, env = doJSON(t, router, "POST", "/api/v1/knowledge-base/1/reject", adminLogin.Token, map[string]string{"reason": "x"})
	if code != 400 || !contains(env.Message, "For input string") {
		t.Fatalf("kb reject admin: %d %+v", code, env)
	}

	// Kol
	code, env = doJSON(t, router, "POST", "/api/v1/kol/collaborations", merchantLogin.Token, map[string]any{
		"kolName": "张三", "kolPlatform": "抖音", "kolAccount": "zs", "merchantId": 1,
		"collaborationType": "PROMOTION", "startTime": "2026-01-01T00:00:00",
		"contractAmount": 100, "commissionRate": 0.1,
	})
	if code != 200 || env.Code != 200 || env.Message != "KOL协作创建成功" {
		t.Fatalf("kol create: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/kol/collaborations", merchantLogin.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("kol create missing: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/v1/kol/collaborations/1", merchantLogin.Token, nil)
	if code != 200 || env.Code != 404 || env.Message != "协作记录不存在" {
		t.Fatalf("kol detail: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/kol/collaborations/1/settle", merchantLogin.Token, map[string]any{"settlementAmount": 10})
	if code != 200 || env.Code != 200 || env.Message != "佣金结算成功" {
		t.Fatalf("kol settle: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/kol/collaborations/1/settle", merchantLogin.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("kol settle missing: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/v1/kol/collaborations/kol/test", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("kol by kol: %d %+v", code, env)
	}
	var kolList []any
	_ = json.Unmarshal(env.Data, &kolList)
	code, env = doJSON(t, router, "GET", "/api/v1/kol/collaborations/merchant/1", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("kol by merchant: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "PUT", "/api/v1/kol/collaborations/1/status?status=COMPLETED", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "状态更新成功" {
		t.Fatalf("kol status: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "GET", "/api/v1/kol/collaborations/1/effect", merchantLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "success" || string(env.Data) != "null" {
		t.Fatalf("kol effect: %d %+v", code, env)
	}

	// Ugc
	code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents", userLogin.Token, map[string]string{"title": "t", "content": "c"})
	if code != 200 || env.Code != 200 || env.Message != "内容发布成功，等待审核" {
		t.Fatalf("ugc publish: %d %+v", code, env)
	}
	for _, tok := range []string{merchantLogin.Token, adminLogin.Token} {
		code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents", tok, map[string]string{"title": "t", "content": "c"})
		if code != 403 || env.Code != 403 {
			t.Fatalf("ugc publish forbidden: %d %+v", code, env)
		}
	}
	code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents", userLogin.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("ugc publish missing: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents/1/interact", userLogin.Token, map[string]string{"interactionType": "LIKE"})
	if code != 200 || env.Code != 200 || env.Message != "互动成功" || string(env.Data) != "false" {
		t.Fatalf("ugc interact: %d %+v", code, env)
	}
	code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents/1/interact", userLogin.Token, map[string]any{})
	if code != 400 || env.Code != 400 || env.Message != "参数验证失败" {
		t.Fatalf("ugc interact missing: %d %+v", code, env)
	}
	// audit missing status -> 500
	code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents/1/audit", adminLogin.Token, nil)
	if code != 500 || env.Code != 500 {
		t.Fatalf("ugc audit missing: %d %+v", code, env)
	}
	// audit admin parse error
	code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents/1/audit?status=approved", adminLogin.Token, nil)
	if code != 400 || !contains(env.Message, "For input string") {
		t.Fatalf("ugc audit admin: %d %+v", code, env)
	}
	// audit forbidden
	for _, tok := range []string{merchantLogin.Token, userLogin.Token} {
		code, env = doJSON(t, router, "POST", "/api/v1/ugc/contents/1/audit?status=approved", tok, nil)
		if code != 403 || env.Code != 403 {
			t.Fatalf("ugc audit forbidden: %d %+v", code, env)
		}
	}
	// list
	code, env = doJSON(t, router, "GET", "/api/v1/ugc/contents", userLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("ugc list: %d %+v", code, env)
	}
	var ugcList map[string]any
	_ = json.Unmarshal(env.Data, &ugcList)
	if ugcList["records"] == nil {
		t.Fatalf("ugc list records: %v", ugcList)
	}
	// by user
	code, env = doJSON(t, router, "GET", "/api/v1/ugc/contents/user/1", userLogin.Token, nil)
	if code != 200 || env.Code != 200 {
		t.Fatalf("ugc by user: %d %+v", code, env)
	}
	var ugcArr []any
	_ = json.Unmarshal(env.Data, &ugcArr)
	// detail
	code, env = doJSON(t, router, "GET", "/api/v1/ugc/contents/1", userLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "获取内容详情成功" {
		t.Fatalf("ugc detail: %d %+v", code, env)
	}
	// delete
	code, env = doJSON(t, router, "DELETE", "/api/v1/ugc/contents/1", userLogin.Token, nil)
	if code != 200 || env.Code != 200 || env.Message != "删除成功" || string(env.Data) != "false" {
		t.Fatalf("ugc delete: %d %+v", code, env)
	}
	for _, tok := range []string{merchantLogin.Token, adminLogin.Token} {
		code, env = doJSON(t, router, "DELETE", "/api/v1/ugc/contents/1", tok, nil)
		if code != 403 || env.Code != 403 {
			t.Fatalf("ugc delete forbidden: %d %+v", code, env)
		}
	}
}

func contains(s, sub string) bool {
	return len(s) >= len(sub) && (func() bool {
		for i := 0; i+len(sub) <= len(s); i++ {
			if s[i:i+len(sub)] == sub {
				return true
			}
		}
		return false
	})()
}
