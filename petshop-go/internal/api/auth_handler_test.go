package api_test

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"petshop-go/internal/api"
	"petshop-go/internal/api/handler"
	"petshop-go/internal/config"
	"petshop-go/internal/model"
	"petshop-go/internal/repository/memrepo"
	"petshop-go/internal/security"
	"petshop-go/internal/service"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type envelope struct {
	Code    int             `json:"code"`
	Message string          `json:"message"`
	Data    json.RawMessage `json:"data"`
	Success bool            `json:"success"`
}

func setup(t *testing.T) (*gin.Engine, *memrepo.Repo) {
	t.Helper()
	gin.SetMode(gin.TestMode)
	repo := memrepo.New()
	jwtMgr := security.NewManager("test-secret-key-for-jwt-token-generation-and-validation-256bits", time.Hour)
	svc := service.NewAuthService(repo, jwtMgr, nil)
	h := handler.NewAuthHandler(svc)
	monitorSvc := service.NewMonitoringService()
	monitorH := handler.NewMonitorHandler(monitorSvc)
	exceptionSvc := service.NewExceptionService()
	exceptionH := handler.NewExceptionHandler(exceptionSvc)
	auditSvc := service.NewAuditService()
	auditH := handler.NewAuditHandler(auditSvc)
	contentSvc := service.NewContentService()
	contentH := handler.NewContentHandler(contentSvc)
	platformSvc := service.NewPlatformService()
	platformH := handler.NewPlatformHandler(platformSvc)
	csH := handler.NewCSHandler()
	marketingH := handler.NewMarketingHandler()
	complianceH := handler.NewComplianceHandler()
	orderHubH := handler.NewOrderHubHandler()
	predictionH := handler.NewPredictionHandler()
	categoryH := handler.NewCategoryHandler()
	promotionH := handler.NewPromotionHandler()
	workflowH := handler.NewWorkflowHandler()
	financeH := handler.NewFinanceHandler()
	merchantH := handler.NewMerchantHandler()
	pmsH := handler.NewPMSHandler()
	crmH := handler.NewCRMHandler()
	erpH := handler.NewERPHandler()
	oaH := handler.NewOAHandler()
	hisH := handler.NewHISHandler()
	integrationH := handler.NewIntegrationHandler()
	biH := handler.NewBIHandler()
	analyticsH := handler.NewAnalyticsHandler()
	riskH := handler.NewRiskHandler()
	openAPIH := handler.NewOpenAPIHandler()
	currencyH := handler.NewCurrencyHandler()
	coreH := handler.NewCoreHandler()
	uploadH := handler.NewUploadHandler()
	wsH := handler.NewWSHandler()
	cfg := &config.Config{Server: config.ServerConfig{Mode: "test"}}
	return api.SetupRouter(h, monitorH, exceptionH, auditH, contentH, platformH, csH, marketingH, complianceH, orderHubH, predictionH, categoryH, promotionH, workflowH, financeH, merchantH, pmsH, crmH, erpH, oaH, hisH, integrationH, biH, analyticsH, riskH, openAPIH, currencyH, coreH, uploadH, wsH, jwtMgr, repo, cfg), repo
}

func doJSON(t *testing.T, router *gin.Engine, method, path, token string, body any) (int, envelope) {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			t.Fatal(err)
		}
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	var env envelope
	_ = json.Unmarshal(w.Body.Bytes(), &env)
	return w.Code, env
}

func seedUser(t *testing.T, repo *memrepo.Repo, phone, password string) {
	t.Helper()
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	err = repo.CreateUser(context.Background(), &model.User{
		Username: "用户一", Phone: phone, Email: "u@t.com", Password: string(hash), Status: "active",
	})
	if err != nil {
		t.Fatal(err)
	}
}

func seedAdmin(t *testing.T, repo *memrepo.Repo, username, password string) {
	t.Helper()
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	_ = repo.CreateAdmin(context.Background(), &model.Admin{Username: username, Password: string(hash)})
}

func TestRegisterLoginUserInfoPasswordLogout(t *testing.T) {
	router, _ := setup(t)
	phone := "13700000001"

	code, env := doJSON(t, router, "POST", "/api/auth/register", "", map[string]string{
		"phone": phone, "password": "123456", "username": "api1", "email": "api1@t.com",
	})
	if code != 201 || env.Code != 200 || env.Message != "Registration successful" || !env.Success {
		t.Fatalf("register: status=%d env=%+v", code, env)
	}
	var login struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &login)
	if login.Token == "" {
		t.Fatal("register: missing token")
	}

	code, env = doJSON(t, router, "POST", "/api/auth/login", "", map[string]string{
		"loginIdentifier": phone, "password": "123456",
	})
	if code != 200 || env.Message != "Login successful" {
		t.Fatalf("login: status=%d env=%+v", code, env)
	}
	_ = json.Unmarshal(env.Data, &login)

	code, env = doJSON(t, router, "GET", "/api/auth/userinfo", login.Token, nil)
	if code != 200 || env.Message != "success" || !strings.Contains(string(env.Data), phone) {
		t.Fatalf("userinfo: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "PUT", "/api/auth/userinfo", login.Token, map[string]string{"username": "api1改"})
	if code != 200 || env.Message != "User info updated successfully" {
		t.Fatalf("update userinfo: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "PUT", "/api/auth/password", login.Token, map[string]string{
		"oldPassword": "123456", "newPassword": "123456",
	})
	if code != 200 || env.Message != "Password changed successfully" {
		t.Fatalf("change password: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/sendVerifyCode", "", map[string]string{"email": "api1@t.com"})
	if code != 200 || env.Message != "Verification code sent successfully" {
		t.Fatalf("sendVerifyCode: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/resetPassword", "", map[string]string{
		"email": "api1@t.com", "verifyCode": "000000", "password": "654321",
	})
	if code != 400 || env.Message != "Invalid verification code" {
		t.Fatalf("resetPassword: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/logout", "", nil)
	if code != 200 || env.Message != "Logout successful" || !strings.Contains(string(env.Data), `"success":true`) {
		t.Fatalf("logout: status=%d env=%+v", code, env)
	}
}

func TestLoginFailureMessages(t *testing.T) {
	router, repo := setup(t)
	seedAdmin(t, repo, "admin", "123456")

	code, env := doJSON(t, router, "POST", "/api/auth/admin/login", "", map[string]string{
		"username": "admin", "password": "wrong-password",
	})
	if code != 401 || env.Code != 401 || env.Message != "Bad credentials" || env.Success {
		t.Fatalf("bad credentials: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/sendVerifyCode", "", map[string]string{})
	if code != 400 || env.Code != 400 || env.Message != "Email is required" {
		t.Fatalf("missing email: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "GET", "/api/auth/userinfo", "", nil)
	if code != 401 || env.Message == "" {
		t.Fatalf("missing token: status=%d env=%+v", code, env)
	}
}

func TestAdminTokenUserInfoReturnsUserNotFound(t *testing.T) {
	router, repo := setup(t)
	seedAdmin(t, repo, "admin", "123456")

	code, env := doJSON(t, router, "POST", "/api/auth/admin/login", "", map[string]string{
		"username": "admin", "password": "123456",
	})
	if code != 200 || env.Message != "Admin login successful" {
		t.Fatalf("admin login: status=%d env=%+v", code, env)
	}
	var login struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &login)

	code, env = doJSON(t, router, "GET", "/api/auth/userinfo", login.Token, nil)
	if code != 401 || env.Code != 401 || env.Message != "User not found" {
		t.Fatalf("admin userinfo: status=%d env=%+v", code, env)
	}
}

func TestMerchantAndAdminRegisterLogin(t *testing.T) {
	router, repo := setup(t)
	hash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.MinCost)
	_ = repo.CreateMerchant(context.Background(), &model.Merchant{
		Name: "商家一", Phone: "13900000001", Password: string(hash), Status: "approved",
	})

	code, env := doJSON(t, router, "POST", "/api/auth/merchant/login", "", map[string]string{
		"username": "13900000001", "password": "123456",
	})
	if code != 200 || env.Message != "Merchant login successful" || !strings.Contains(string(env.Data), `"token"`) {
		t.Fatalf("merchant login: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/merchant/register", "", map[string]string{
		"phone": "13600000001", "password": "123456", "merchantName": "m1", "email": "m1@t.com",
	})
	if code != 201 || env.Message != "Merchant registration successful" {
		t.Fatalf("merchant register: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/admin/register", "", map[string]string{
		"username": "a1", "password": "123456", "phone": "13500000001",
	})
	if code != 201 || env.Message != "Admin registration successful" {
		t.Fatalf("admin register: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/admin/login", "", map[string]string{
		"username": "a1", "password": "123456",
	})
	if code != 200 || env.Message != "Admin login successful" {
		t.Fatalf("admin login: status=%d env=%+v", code, env)
	}
}

func TestMerchantStaffRegisterAndLogin(t *testing.T) {
	router, repo := setup(t)
	merchantHash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.MinCost)
	_ = repo.CreateMerchant(context.Background(), &model.Merchant{
		Name: "商家一", Phone: "13900000001", Password: string(merchantHash), Status: "approved",
	})
	code, env := doJSON(t, router, "POST", "/api/auth/merchant/login", "", map[string]string{
		"username": "13900000001", "password": "123456",
	})
	if code != 200 {
		t.Fatalf("merchant login: status=%d env=%+v", code, env)
	}
	var login struct {
		Token string `json:"token"`
	}
	_ = json.Unmarshal(env.Data, &login)

	code, env = doJSON(t, router, "POST", "/api/auth/merchant/staff/register", login.Token, map[string]any{
		"merchantId": 1, "username": "st1", "phone": "13400000088", "email": "st1@t.com",
		"password": "123456", "confirmPassword": "123456", "role": "STAFF", "realName": "员工",
	})
	if code != 201 || env.Message != "员工账号注册成功" {
		t.Fatalf("staff register: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/merchant/staff/login", "", map[string]string{
		"loginIdentifier": "13400000088", "password": "123456",
	})
	if code != 200 || env.Message != "登录成功" || !strings.Contains(string(env.Data), `"permissions"`) {
		t.Fatalf("staff login: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "GET", "/api/auth/merchant/userinfo", login.Token, nil)
	if code != 401 || env.Message != "用户不存在" {
		t.Fatalf("merchant token userinfo: status=%d env=%+v", code, env)
	}

	code, env = doJSON(t, router, "POST", "/api/auth/merchant/logout", login.Token, nil)
	if code != 200 || env.Message != "退出登录成功" {
		t.Fatalf("merchant logout: status=%d env=%+v", code, env)
	}
}

func TestPing(t *testing.T) {
	router, _ := setup(t)
	req := httptest.NewRequest(http.MethodGet, "/ping", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	if w.Code != 200 || !strings.Contains(w.Body.String(), "pong") {
		t.Fatalf("ping: %d %s", w.Code, w.Body.String())
	}
}
