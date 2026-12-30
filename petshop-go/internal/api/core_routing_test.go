package api_test

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"petshop-go/internal/model"

	"golang.org/x/crypto/bcrypt"
)

type coreRoutingCase struct {
	method     string
	path       string
	role       string // admin / merchant / user
	wantPhrase string
}

func TestCoreMisroutedRoutesUseDedicatedHandlers(t *testing.T) {
	router, repo := setup(t)

	seedAdmin(t, repo, "admin", "123456")
	adminCode, adminEnv := doJSON(t, router, "POST", "/api/auth/admin/login", "", map[string]string{
		"username": "admin", "password": "123456",
	})
	if adminCode != 200 {
		t.Fatalf("admin login: status=%d env=%+v", adminCode, adminEnv)
	}
	var tokenData struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(adminEnv.Data, &tokenData)
	adminToken := tokenData.Token

	hash, err := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	if err := repo.CreateMerchant(context.Background(), &model.Merchant{
		Name: "商家一", Phone: "13900000001", Password: string(hash), Status: "approved",
	}); err != nil {
		t.Fatal(err)
	}
	merchantCode, merchantEnv := doJSON(t, router, "POST", "/api/auth/merchant/login", "", map[string]string{
		"username": "13900000001", "password": "123456",
	})
	if merchantCode != 200 {
		t.Fatalf("merchant login: status=%d env=%+v", merchantCode, merchantEnv)
	}
	tokenData.Token = ""
	_ = json.Unmarshal(merchantEnv.Data, &tokenData)
	merchantToken := tokenData.Token

	userCode, userEnv := doJSON(t, router, "POST", "/api/auth/register", "", map[string]string{
		"phone": "13700000002", "password": "123456", "username": "u2", "email": "u2@t.com",
	})
	if userCode != 201 {
		t.Fatalf("user register: status=%d env=%+v", userCode, userEnv)
	}
	tokenData.Token = ""
	_ = json.Unmarshal(userEnv.Data, &tokenData)
	userToken := tokenData.Token

	tokens := map[string]string{"admin": adminToken, "merchant": merchantToken, "user": userToken}
	if adminToken == "" || merchantToken == "" || userToken == "" {
		t.Fatalf("missing tokens: admin=%q merchant=%q user=%q", adminToken, merchantToken, userToken)
	}

	const (
		phraseAdoption      = "领养宠物接口尚未迁移"
		phraseProductBiz    = "商品业务规则接口尚未迁移"
		phraseProductEngage = "商品收藏/搜索/评价/统计接口尚未迁移"
		phraseTreatment     = "治疗订单接口尚未迁移"
		phraseDistribution  = "分销订单接口尚未迁移"
		phraseOrderStats    = "订单统计接口尚未迁移"
		phraseOrderAction   = "订单状态操作接口尚未迁移"
		phraseApptAction    = "预约状态操作接口尚未迁移"
	)

	cases := []coreRoutingCase{
		// 领养宠物 8
		{"GET", "/api/admin/adoption-pets", "admin", phraseAdoption},
		{"GET", "/api/admin/adoption-pets/7", "admin", phraseAdoption},
		{"POST", "/api/admin/adoption-pets", "admin", phraseAdoption},
		{"PUT", "/api/admin/adoption-pets/7", "admin", phraseAdoption},
		{"DELETE", "/api/admin/adoption-pets/7", "admin", phraseAdoption},
		{"PUT", "/api/admin/adoption-pets/7/status", "admin", phraseAdoption},
		{"GET", "/api/adoptions/pets", "user", phraseAdoption},
		{"GET", "/api/adoptions/pets/7", "user", phraseAdoption},
		// 商品业务规则 9
		{"GET", "/api/products/business/expiry/near", "user", phraseProductBiz},
		{"GET", "/api/products/business/expiry/check/7", "user", phraseProductBiz},
		{"GET", "/api/products/business/expiry/expiring-soon", "user", phraseProductBiz},
		{"POST", "/api/products/business/expiry/update-status", "user", phraseProductBiz},
		{"GET", "/api/products/business/limit/check", "user", phraseProductBiz},
		{"GET", "/api/products/business/limit/region/check", "user", phraseProductBiz},
		{"GET", "/api/products/business/size/available", "user", phraseProductBiz},
		{"GET", "/api/products/business/size/stock", "user", phraseProductBiz},
		{"POST", "/api/products/business/size/validate", "user", phraseProductBiz},
		// 商品收藏/搜索/评价/统计 6
		{"POST", "/api/user/favorites/products", "user", phraseProductEngage},
		{"DELETE", "/api/user/favorites/products/7", "user", phraseProductEngage},
		{"GET", "/api/user/favorites/products/7/check", "user", phraseProductEngage},
		{"GET", "/api/products/search", "user", phraseProductEngage},
		{"GET", "/api/products/7/reviews", "user", phraseProductEngage},
		{"GET", "/api/merchant/statistics/products", "merchant", phraseProductEngage},
		// 治疗订单 5
		{"GET", "/api/merchant/treatment-orders", "merchant", phraseTreatment},
		{"POST", "/api/merchant/treatment-orders", "merchant", phraseTreatment},
		{"PUT", "/api/merchant/treatment-orders/7/status", "merchant", phraseTreatment},
		{"GET", "/api/merchant/treatment-orders/by-record/7", "merchant", phraseTreatment},
		{"GET", "/api/merchant/treatment-orders/estimate", "merchant", phraseTreatment},
		// 分销订单 2
		{"GET", "/api/admin/distribution/7/orders", "admin", phraseDistribution},
		{"GET", "/api/admin/distribution/7/orders/history", "admin", phraseDistribution},
		// 订单统计 1
		{"GET", "/api/merchant/statistics/orders", "merchant", phraseOrderStats},
		// 用户订单动作 8
		{"POST", "/api/user/orders/preview", "user", phraseOrderAction},
		{"POST", "/api/user/orders/7/pay", "user", phraseOrderAction},
		{"GET", "/api/user/orders/7/pay/status", "user", phraseOrderAction},
		{"PUT", "/api/user/orders/7/cancel", "user", phraseOrderAction},
		{"POST", "/api/user/orders/7/refund", "user", phraseOrderAction},
		{"PUT", "/api/user/orders/7/confirm", "user", phraseOrderAction},
		{"PUT", "/api/user/orders/batch-cancel", "user", phraseOrderAction},
		{"DELETE", "/api/user/orders/batch-delete", "user", phraseOrderAction},
		// 预约动作 7
		{"PUT", "/api/merchant/appointments/7/status", "merchant", phraseApptAction},
		{"GET", "/api/merchant/appointments/recent", "merchant", phraseApptAction},
		{"POST", "/api/user/appointments/7/pay", "user", phraseApptAction},
		{"POST", "/api/user/appointments/7/cancel", "user", phraseApptAction},
		{"POST", "/api/user/appointments/7/check-in", "user", phraseApptAction},
		{"GET", "/api/user/appointments/7/queue-status", "user", phraseApptAction},
		{"GET", "/api/user/appointments/stats", "user", phraseApptAction},
	}
	if len(cases) != 46 {
		t.Fatalf("cases=%d want=46", len(cases))
	}

	for _, tc := range cases {
		code, env := doJSON(t, router, tc.method, tc.path, tokens[tc.role], map[string]any{"status": "paid"})
		if code != 501 || env.Code != 501 || env.Success {
			t.Fatalf("%s %s: status=%d env=%+v, want 501 dedicated handler", tc.method, tc.path, code, env)
		}
		if !strings.Contains(env.Message, tc.wantPhrase) {
			t.Fatalf("%s %s: message=%q want contain %q", tc.method, tc.path, env.Message, tc.wantPhrase)
		}
	}

	// Fallback routes are served by Handle but must not fake success (MIG-0060).
	code, env := doJSON(t, router, "GET", "/api/user/cart", userToken, nil)
	if code != 501 || env.Code != 501 || env.Success {
		t.Fatalf("fallback route should return 501, got status=%d env=%+v", code, env)
	}
	if !strings.Contains(env.Message, "MIG-0060") {
		t.Fatalf("fallback route message should mention MIG-0060, got %q", env.Message)
	}

	// Unknown routes must still honor the JSON envelope contract.
	code, env = doJSON(t, router, "GET", "/api/does-not-exist", userToken, nil)
	if code != 404 || env.Code != 404 || env.Success {
		t.Fatalf("unknown route should return JSON 404 envelope, got status=%d env=%+v", code, env)
	}
}
