package handler

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"petshop-go/internal/model"
	"petshop-go/internal/repository"
	"petshop-go/internal/service"

	"github.com/gin-gonic/gin"
)

type coreTestRepo struct {
	repository.CoreRepository
	pets         map[uint]model.Pet
	products     map[uint]model.Product
	orders       map[uint]model.Order
	appointments map[uint]model.Appointment
	updatedPet   uint
	updatedProd  uint
	updatedOrder uint
	updatedAppt  uint
	deletedPet   uint
	deletedProd  uint
	deletedOrder uint
}

func newCoreTestRepo() *coreTestRepo {
	return &coreTestRepo{
		pets:         map[uint]model.Pet{7: {ID: 7, UserID: 2, Name: "Milo"}},
		products:     map[uint]model.Product{7: {ID: 7, Name: "Food"}},
		orders:       map[uint]model.Order{7: {ID: 7, OrderNo: "O-7"}},
		appointments: map[uint]model.Appointment{7: {ID: 7, Status: "pending"}},
	}
}

func (r *coreTestRepo) GetPet(_ context.Context, id uint) (*model.Pet, error) {
	p, ok := r.pets[id]
	if !ok {
		return nil, nil
	}
	return &p, nil
}
func (r *coreTestRepo) UpdatePet(_ context.Context, p *model.Pet) error {
	r.updatedPet = p.ID
	r.pets[p.ID] = *p
	return nil
}
func (r *coreTestRepo) DeletePet(_ context.Context, id uint) error {
	r.deletedPet = id
	delete(r.pets, id)
	return nil
}
func (r *coreTestRepo) ListPetsByUser(_ context.Context, _ uint) ([]model.Pet, error) {
	return nil, nil
}

func (r *coreTestRepo) GetProduct(_ context.Context, id uint) (*model.Product, error) {
	p, ok := r.products[id]
	if !ok {
		return nil, nil
	}
	return &p, nil
}
func (r *coreTestRepo) UpdateProduct(_ context.Context, p *model.Product) error {
	r.updatedProd = p.ID
	r.products[p.ID] = *p
	return nil
}
func (r *coreTestRepo) DeleteProduct(_ context.Context, id uint) error {
	r.deletedProd = id
	delete(r.products, id)
	return nil
}
func (r *coreTestRepo) ListProducts(_ context.Context, _ uint) ([]model.Product, error) {
	return nil, nil
}

func (r *coreTestRepo) GetOrder(_ context.Context, id uint) (*model.Order, error) {
	o, ok := r.orders[id]
	if !ok {
		return nil, nil
	}
	return &o, nil
}
func (r *coreTestRepo) UpdateOrder(_ context.Context, o *model.Order) error {
	r.updatedOrder = o.ID
	r.orders[o.ID] = *o
	return nil
}
func (r *coreTestRepo) DeleteOrder(_ context.Context, id uint) error {
	r.deletedOrder = id
	delete(r.orders, id)
	return nil
}
func (r *coreTestRepo) ListOrders(_ context.Context, _, _ uint) ([]model.Order, error) {
	return nil, nil
}

func (r *coreTestRepo) GetAppointment(_ context.Context, id uint) (*model.Appointment, error) {
	a, ok := r.appointments[id]
	if !ok {
		return nil, nil
	}
	return &a, nil
}
func (r *coreTestRepo) UpdateAppointment(_ context.Context, a *model.Appointment) error {
	r.updatedAppt = a.ID
	r.appointments[a.ID] = *a
	return nil
}
func (r *coreTestRepo) ListAppointments(_ context.Context, _, _ uint) ([]model.Appointment, error) {
	return nil, nil
}

func (r *coreTestRepo) CreateAddress(_ context.Context, _ *model.Address) error { return nil }
func (r *coreTestRepo) ListAddressesByUser(_ context.Context, _ uint) ([]model.Address, error) { return nil, nil }
func (r *coreTestRepo) GetAddress(_ context.Context, _ uint) (*model.Address, error) { return nil, nil }
func (r *coreTestRepo) UpdateAddress(_ context.Context, _ *model.Address) error { return nil }
func (r *coreTestRepo) DeleteAddress(_ context.Context, _ uint) error { return nil }
func (r *coreTestRepo) ClearDefaultAddressByUser(_ context.Context, _ uint) error { return nil }

type testEnvelope struct {
	Code    int             `json:"code"`
	Message string          `json:"message"`
	Data    json.RawMessage `json:"data"`
	Success bool            `json:"success"`
}

func setupCoreTestRouter(repo *coreTestRepo) *gin.Engine {
	gin.SetMode(gin.TestMode)
	h := NewCoreHandler(service.NewCoreService(repo, nil))
	r := gin.New()
	r.GET("/api/user/pets/:id", h.GetPet)
	r.PUT("/api/user/pets/:id", h.UpdatePet)
	r.DELETE("/api/user/pets/:id", h.DeletePet)
	r.GET("/api/products/:id", h.GetProduct)
	r.PUT("/api/merchant/products/:id", h.UpdateProduct)
	r.DELETE("/api/merchant/products/:id", h.DeleteProduct)
	r.GET("/api/user/orders/:id", h.GetOrder)
	r.DELETE("/api/user/orders/:id", h.DeleteOrder)
	r.PUT("/api/merchant/orders/:id/status", h.UpdateOrder)
	r.GET("/api/user/appointments/:id", h.GetAppointment)
	return r
}

func doCoreRequest(t *testing.T, r *gin.Engine, method, path, body string) (int, testEnvelope) {
	t.Helper()
	var reader *bytes.Reader
	if body == "" {
		reader = bytes.NewReader(nil)
	} else {
		reader = bytes.NewReader([]byte(body))
	}
	req := httptest.NewRequest(method, path, reader)
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	var env testEnvelope
	if err := json.Unmarshal(w.Body.Bytes(), &env); err != nil {
		t.Fatalf("%s %s: invalid json %q: %v", method, path, w.Body.String(), err)
	}
	return w.Code, env
}

func dataID(t *testing.T, env testEnvelope) uint {
	t.Helper()
	var obj map[string]any
	if err := json.Unmarshal(env.Data, &obj); err != nil {
		t.Fatalf("data is not an object: %s", string(env.Data))
	}
	v, ok := obj["id"].(float64)
	if !ok {
		t.Fatalf("data has no numeric id: %s", string(env.Data))
	}
	return uint(v)
}

func TestCoreHandlerRouteIDParsing(t *testing.T) {
	cases := []struct {
		name       string
		method     string
		path       string
		body       string
		wantStatus int
		notFound   bool
	}{
		{"pet detail", "GET", "/api/user/pets/7", "", 200, false},
		{"pet detail missing", "GET", "/api/user/pets/999", "", 404, true},
		{"pet update", "PUT", "/api/user/pets/7", `{"name":"NewName"}`, 200, false},
		{"pet update invalid id", "PUT", "/api/user/pets/abc", `{"name":"NewName"}`, 400, false},
		{"pet delete", "DELETE", "/api/user/pets/7", "", 200, false},
		{"product detail", "GET", "/api/products/7", "", 200, false},
		{"product detail missing", "GET", "/api/products/999", "", 404, true},
		{"product update", "PUT", "/api/merchant/products/7", `{"name":"NewFood"}`, 200, false},
		{"product delete", "DELETE", "/api/merchant/products/7", "", 200, false},
		{"order detail", "GET", "/api/user/orders/7", "", 200, false},
		{"order detail missing", "GET", "/api/user/orders/999", "", 404, true},
		{"order update", "PUT", "/api/merchant/orders/7/status", `{"status":"paid"}`, 200, false},
		{"order delete", "DELETE", "/api/user/orders/7", "", 200, false},
		{"appointment detail", "GET", "/api/user/appointments/7", "", 200, false},
		{"appointment detail missing", "GET", "/api/user/appointments/999", "", 404, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			repo := newCoreTestRepo()
			r := setupCoreTestRouter(repo)
			status, env := doCoreRequest(t, r, tc.method, tc.path, tc.body)
			if status != tc.wantStatus {
				t.Fatalf("status=%d want=%d body=%+v", status, tc.wantStatus, env)
			}
			if tc.notFound {
				if env.Code != 404 || env.Data != nil && string(env.Data) != "null" {
					t.Fatalf("not found envelope mismatch: %+v", env)
				}
				return
			}
			if tc.wantStatus == 200 && (tc.method == "GET" || tc.method == "PUT") {
				if id := dataID(t, env); id != 7 {
					t.Fatalf("%s id=%d want=7", tc.method, id)
				}
			}
		})
	}
}

func TestCoreHandlerUpdatesAndDeletesUseRouteID(t *testing.T) {
	repo := newCoreTestRepo()
	r := setupCoreTestRouter(repo)

	if status, _ := doCoreRequest(t, r, "PUT", "/api/user/pets/7", `{"name":"NewName"}`); status != 200 {
		t.Fatalf("pet update status=%d", status)
	}
	if repo.updatedPet != 7 || repo.pets[7].Name != "NewName" {
		t.Fatalf("pet update id=%d pet=%+v", repo.updatedPet, repo.pets[7])
	}
	if status, _ := doCoreRequest(t, r, "DELETE", "/api/user/pets/7", ""); status != 200 {
		t.Fatalf("pet delete status=%d", status)
	}
	if repo.deletedPet != 7 {
		t.Fatalf("pet delete id=%d want=7", repo.deletedPet)
	}

	if status, _ := doCoreRequest(t, r, "PUT", "/api/merchant/products/7", `{"name":"NewFood"}`); status != 200 {
		t.Fatalf("product update status=%d", status)
	}
	if repo.updatedProd != 7 || repo.products[7].Name != "NewFood" {
		t.Fatalf("product update id=%d product=%+v", repo.updatedProd, repo.products[7])
	}
	if status, _ := doCoreRequest(t, r, "DELETE", "/api/merchant/products/7", ""); status != 200 {
		t.Fatalf("product delete status=%d", status)
	}
	if repo.deletedProd != 7 {
		t.Fatalf("product delete id=%d want=7", repo.deletedProd)
	}

	if status, _ := doCoreRequest(t, r, "PUT", "/api/merchant/orders/7/status", `{"status":"paid"}`); status != 200 {
		t.Fatalf("order update status=%d", status)
	}
	if repo.updatedOrder != 7 || repo.orders[7].Status != "paid" {
		t.Fatalf("order update id=%d order=%+v", repo.updatedOrder, repo.orders[7])
	}
	if status, _ := doCoreRequest(t, r, "DELETE", "/api/user/orders/7", ""); status != 200 {
		t.Fatalf("order delete status=%d", status)
	}
	if repo.deletedOrder != 7 {
		t.Fatalf("order delete id=%d want=7", repo.deletedOrder)
	}

}

func TestCoreHandlerFallbackNoLongerDispatchesBySubstring(t *testing.T) {
	repo := newCoreTestRepo()
	gin.SetMode(gin.TestMode)
	h := NewCoreHandler(service.NewCoreService(repo, nil))
	r := gin.New()
	r.POST("/api/user/orders/:id/pay", h.Handle)
	r.GET("/api/products/search", h.Handle)
	r.POST("/api/admin/adoption-pets", h.Handle)
	r.DELETE("/api/user/pets/:id", h.Handle)
	r.POST("/api/user/appointments/:id/pay", h.Handle)
	for _, tc := range []struct{ method, path, body string }{
		{"POST", "/api/user/orders/7/pay", `{"x":1}`},
		{"GET", "/api/products/search", ""},
		{"POST", "/api/admin/adoption-pets", `{"name":"Milo"}`},
		{"DELETE", "/api/user/pets/7", ""},
		{"POST", "/api/user/appointments/7/pay", `{"x":1}`},
	} {
		status, env := doCoreRequest(t, r, tc.method, tc.path, tc.body)
		if status != 501 || env.Code != 501 {
			t.Fatalf("%s %s: fallback must not dispatch by substring and is unimplemented, status=%d env=%+v", tc.method, tc.path, status, env)
		}
	}
	if repo.updatedPet != 0 || repo.deletedPet != 0 || repo.updatedProd != 0 || repo.deletedProd != 0 {
		t.Fatalf("fallback must not write core tables: %+v", repo)
	}
}

func TestCoreHandlerDedicatedMisroutedHandlersReturn501(t *testing.T) {
	repo := newCoreTestRepo()
	gin.SetMode(gin.TestMode)
	h := NewCoreHandler(service.NewCoreService(repo, nil))
	r := gin.New()
	type route struct {
		method, path, pattern string
		h                     gin.HandlerFunc
	}
	var routes []route
	add := func(method, pattern string, fn gin.HandlerFunc) {
		routes = append(routes, route{method: method, pattern: pattern, h: fn})
	}
	for _, p := range []string{"/api/admin/adoption-pets", "/api/admin/adoption-pets/:id", "/api/adoptions/pets", "/api/adoptions/pets/:id"} {
		add("GET", p, h.AdoptionPet)
	}
	add("POST", "/api/admin/adoption-pets", h.AdoptionPet)
	add("PUT", "/api/admin/adoption-pets/:id", h.AdoptionPet)
	add("PUT", "/api/admin/adoption-pets/:id/status", h.AdoptionPet)
	add("DELETE", "/api/admin/adoption-pets/:id", h.AdoptionPet)
	for _, p := range []string{
		"/api/products/business/expiry/near", "/api/products/business/expiry/check/:id",
		"/api/products/business/expiry/expiring-soon", "/api/products/business/limit/check",
		"/api/products/business/limit/region/check", "/api/products/business/size/available",
		"/api/products/business/size/stock",
	} {
		add("GET", p, h.ProductBusiness)
	}
	add("POST", "/api/products/business/expiry/update-status", h.ProductBusiness)
	add("POST", "/api/products/business/size/validate", h.ProductBusiness)
	for _, p := range []string{
		"/api/products/search", "/api/products/:id/reviews", "/api/merchant/statistics/products",
		"/api/user/favorites/products/:id/check",
	} {
		add("GET", p, h.ProductEngagement)
	}
	add("POST", "/api/user/favorites/products", h.ProductEngagement)
	add("DELETE", "/api/user/favorites/products/:id", h.ProductEngagement)
	for _, p := range []string{"/api/merchant/treatment-orders", "/api/merchant/treatment-orders/by-record/:id", "/api/merchant/treatment-orders/estimate"} {
		add("GET", p, h.TreatmentOrder)
	}
	add("POST", "/api/merchant/treatment-orders", h.TreatmentOrder)
	add("PUT", "/api/merchant/treatment-orders/:id/status", h.TreatmentOrder)
	add("GET", "/api/admin/distribution/:id/orders", h.DistributionOrder)
	add("GET", "/api/admin/distribution/:id/orders/history", h.DistributionOrder)
	add("GET", "/api/merchant/statistics/orders", h.OrderStatistics)
	add("POST", "/api/user/orders/preview", h.UserOrderAction)
	add("POST", "/api/user/orders/:id/pay", h.UserOrderAction)
	add("GET", "/api/user/orders/:id/pay/status", h.UserOrderAction)
	add("PUT", "/api/user/orders/:id/cancel", h.UserOrderAction)
	add("POST", "/api/user/orders/:id/refund", h.UserOrderAction)
	add("PUT", "/api/user/orders/:id/confirm", h.UserOrderAction)
	add("PUT", "/api/user/orders/batch-cancel", h.UserOrderAction)
	add("DELETE", "/api/user/orders/batch-delete", h.UserOrderAction)
	add("PUT", "/api/merchant/appointments/:id/status", h.AppointmentAction)
	add("GET", "/api/merchant/appointments/recent", h.AppointmentAction)
	add("GET", "/api/user/appointments/:id/queue-status", h.AppointmentAction)
	add("GET", "/api/user/appointments/stats", h.AppointmentAction)
	add("POST", "/api/user/appointments/:id/pay", h.AppointmentAction)
	add("POST", "/api/user/appointments/:id/cancel", h.AppointmentAction)
	add("POST", "/api/user/appointments/:id/check-in", h.AppointmentAction)
	if len(routes) != 46 {
		t.Fatalf("registered routes=%d want=46", len(routes))
	}
	for _, rt := range routes {
		switch rt.method {
		case "GET":
			r.GET(rt.pattern, rt.h)
		case "POST":
			r.POST(rt.pattern, rt.h)
		case "PUT":
			r.PUT(rt.pattern, rt.h)
		case "DELETE":
			r.DELETE(rt.pattern, rt.h)
		}
	}
	for _, rt := range routes {
		path := strings.NewReplacer(":id", "7").Replace(rt.pattern)
		status, env := doCoreRequest(t, r, rt.method, path, `{}`)
		if status != 501 || env.Code != 501 || env.Success {
			t.Fatalf("%s %s: status=%d env=%+v", rt.method, path, status, env)
		}
	}
	if repo.updatedPet != 0 || repo.deletedPet != 0 || repo.updatedProd != 0 || repo.deletedProd != 0 ||
		repo.updatedOrder != 0 || repo.deletedOrder != 0 || repo.updatedAppt != 0 {
		t.Fatalf("misrouted handlers must not write core tables: %+v", repo)
	}
}

func TestCoreHandlerUsesParamNotTemplate(t *testing.T) {
	repo := newCoreTestRepo()
	gin.SetMode(gin.TestMode)
	h := NewCoreHandler(service.NewCoreService(repo, nil))
	r := gin.New()
	r.GET("/api/products/:id", func(c *gin.Context) {
		if got := h.parseID(c); got != 7 {
			t.Errorf("parseID=%d want=7", got)
		}
		c.Status(http.StatusNoContent)
	})
	w := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/api/products/7", nil)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusNoContent {
		t.Fatalf("status=%d", w.Code)
	}
}
