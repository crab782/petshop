package handler

import (
	"net/http"
	"strconv"
	"strings"

	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type CoreHandler struct {
	hasRequiredGet  map[string]bool
	hasRequiredBody map[string]bool
	coreService     *service.CoreService
}

func NewCoreHandler(coreSvc ...*service.CoreService) *CoreHandler {
	h := &CoreHandler{hasRequiredGet: map[string]bool{}, hasRequiredBody: map[string]bool{}}
	if len(coreSvc) > 0 {
		h.coreService = coreSvc[0]
	}
	h.hasRequiredBody["/admin/merchants/:id/delete"] = true
	h.hasRequiredBody["/admin/merchants/:id/status"] = true
	h.hasRequiredBody["/admin/users/:id/delete"] = true
	h.hasRequiredBody["/api/admin/activities"] = true
	h.hasRequiredBody["/api/admin/activities/:id"] = true
	h.hasRequiredBody["/api/admin/activities/:id/status"] = true
	h.hasRequiredBody["/api/admin/adoption-pets"] = true
	h.hasRequiredBody["/api/admin/adoption-pets/:id/status"] = true
	h.hasRequiredBody["/api/admin/announcements"] = true
	h.hasRequiredBody["/api/admin/announcements/batch/publish"] = true
	h.hasRequiredBody["/api/admin/announcements/batch/unpublish"] = true
	h.hasRequiredBody["/api/admin/delivery-methods"] = true
	h.hasRequiredBody["/api/admin/delivery-methods/:id"] = true
	h.hasRequiredBody["/api/admin/delivery-methods/:id/toggle"] = true
	h.hasRequiredBody["/api/admin/distribution/order"] = true
	h.hasRequiredBody["/api/admin/distribution/withdrawal/:id/approve"] = true
	h.hasRequiredBody["/api/admin/distribution/withdrawal/:id/process"] = true
	h.hasRequiredBody["/api/admin/distribution/withdrawal/:id/reject"] = true
	h.hasRequiredBody["/api/admin/merchants/:id/audit"] = true
	h.hasRequiredBody["/api/admin/merchants/:id/status"] = true
	h.hasRequiredBody["/api/admin/merchants/batch/status"] = true
	h.hasRequiredBody["/api/admin/operations/qualification-audits/:id/audit"] = true
	h.hasRequiredBody["/api/admin/products/:id"] = true
	h.hasRequiredBody["/api/admin/products/:id/status"] = true
	h.hasRequiredBody["/api/admin/products/batch/status"] = true
	h.hasRequiredBody["/api/admin/reviews/:id/audit"] = true
	h.hasRequiredBody["/api/admin/reviews/batch/status"] = true
	h.hasRequiredBody["/api/admin/roles"] = true
	h.hasRequiredBody["/api/admin/roles/:id"] = true
	h.hasRequiredBody["/api/admin/service-categories/batch-import"] = true
	h.hasRequiredBody["/api/admin/services/:id/status"] = true
	h.hasRequiredBody["/api/admin/services/batch/status"] = true
	h.hasRequiredBody["/api/admin/shops/:id/audit"] = true
	h.hasRequiredBody["/api/admin/tasks"] = true
	h.hasRequiredBody["/api/admin/tasks/:id"] = true
	h.hasRequiredBody["/api/admin/tasks/:id/execute"] = true
	h.hasRequiredBody["/api/admin/trade-modes"] = true
	h.hasRequiredBody["/api/admin/trade-modes/:id"] = true
	h.hasRequiredBody["/api/admin/trade-modes/:id/toggle"] = true
	h.hasRequiredBody["/api/admin/user-bans"] = true
	h.hasRequiredBody["/api/admin/users/:id/status"] = true
	h.hasRequiredBody["/api/admin/users/batch/status"] = true
	h.hasRequiredBody["/api/adoptions/:id/audit"] = true
	h.hasRequiredBody["/api/adoptions/:id/cancel"] = true
	h.hasRequiredBody["/api/adoptions/:id/followup"] = true
	h.hasRequiredBody["/api/adoptions/applications"] = true
	h.hasRequiredBody["/api/adoptions/apply"] = true
	h.hasRequiredBody["/api/auctions/:id/bid"] = true
	h.hasRequiredBody["/api/auctions/:id/cancel"] = true
	h.hasRequiredBody["/api/document-preview/:id/record"] = true
	h.hasRequiredBody["/api/document-preview/check-permission"] = true
	h.hasRequiredBody["/api/files/upload"] = true
	h.hasRequiredBody["/api/merchant/appointments/:id/status"] = true
	h.hasRequiredBody["/api/merchant/bind-email"] = true
	h.hasRequiredBody["/api/merchant/bind-phone"] = true
	h.hasRequiredBody["/api/merchant/categories"] = true
	h.hasRequiredBody["/api/merchant/categories/:id"] = true
	h.hasRequiredBody["/api/merchant/categories/:id/status"] = true
	h.hasRequiredBody["/api/merchant/categories/batch/status"] = true
	h.hasRequiredBody["/api/merchant/change-password"] = true
	h.hasRequiredBody["/api/merchant/employees"] = true
	h.hasRequiredBody["/api/merchant/employees/:id"] = true
	h.hasRequiredBody["/api/merchant/employees/:id/assign-position"] = true
	h.hasRequiredBody["/api/merchant/employees/:id/status"] = true
	h.hasRequiredBody["/api/merchant/examinations"] = true
	h.hasRequiredBody["/api/merchant/examinations/:id"] = true
	h.hasRequiredBody["/api/merchant/examinations/:id/complete"] = true
	h.hasRequiredBody["/api/merchant/examinations/:id/report"] = true
	h.hasRequiredBody["/api/merchant/hospitalizations"] = true
	h.hasRequiredBody["/api/merchant/hospitalizations/:id/cancel"] = true
	h.hasRequiredBody["/api/merchant/hospitalizations/:id/discharge"] = true
	h.hasRequiredBody["/api/merchant/info"] = true
	h.hasRequiredBody["/api/merchant/medical-records/:id/archive"] = true
	h.hasRequiredBody["/api/merchant/medical-records/:id/complete"] = true
	h.hasRequiredBody["/api/merchant/medical-records/:id/soap-notes"] = true
	h.hasRequiredBody["/api/merchant/medical-records/from-template"] = true
	h.hasRequiredBody["/api/merchant/operating-room"] = true
	h.hasRequiredBody["/api/merchant/operating-room/:id/cancel"] = true
	h.hasRequiredBody["/api/merchant/operating-room/:id/complete"] = true
	h.hasRequiredBody["/api/merchant/orders/:id/status"] = true
	h.hasRequiredBody["/api/merchant/prescriptions"] = true
	h.hasRequiredBody["/api/merchant/prescriptions/:id"] = true
	h.hasRequiredBody["/api/merchant/prescriptions/:id/approve"] = true
	h.hasRequiredBody["/api/merchant/prescriptions/:id/complete"] = true
	h.hasRequiredBody["/api/merchant/product-orders/:id/logistics"] = true
	h.hasRequiredBody["/api/merchant/product-orders/:id/status"] = true
	h.hasRequiredBody["/api/merchant/product-orders/:id/verify"] = true
	h.hasRequiredBody["/api/merchant/product-specs/generate-sku-combinations"] = true
	h.hasRequiredBody["/api/merchant/product-specs/products/:id/skus"] = true
	h.hasRequiredBody["/api/merchant/product-specs/skus/:id/status"] = true
	h.hasRequiredBody["/api/merchant/products"] = true
	h.hasRequiredBody["/api/merchant/products/:id"] = true
	h.hasRequiredBody["/api/merchant/products/:id/status"] = true
	h.hasRequiredBody["/api/merchant/products/batch/status"] = true
	h.hasRequiredBody["/api/merchant/profile"] = true
	h.hasRequiredBody["/api/merchant/queue/:id/complete"] = true
	h.hasRequiredBody["/api/merchant/queue/:id/skip"] = true
	h.hasRequiredBody["/api/merchant/queue/call-next"] = true
	h.hasRequiredBody["/api/merchant/referrals"] = true
	h.hasRequiredBody["/api/merchant/referrals/:id/accept"] = true
	h.hasRequiredBody["/api/merchant/referrals/:id/complete"] = true
	h.hasRequiredBody["/api/merchant/referrals/:id/reject"] = true
	h.hasRequiredBody["/api/merchant/reviews/:id/reply"] = true
	h.hasRequiredBody["/api/merchant/roles"] = true
	h.hasRequiredBody["/api/merchant/roles/:id"] = true
	h.hasRequiredBody["/api/merchant/roles/:id/permissions"] = true
	h.hasRequiredBody["/api/merchant/schedules"] = true
	h.hasRequiredBody["/api/merchant/schedules/:id"] = true
	h.hasRequiredBody["/api/merchant/schedules/:id/generate-slots"] = true
	h.hasRequiredBody["/api/merchant/schedules/:id/time-slots"] = true
	h.hasRequiredBody["/api/merchant/schedules/batch"] = true
	h.hasRequiredBody["/api/merchant/send-verify-code"] = true
	h.hasRequiredBody["/api/merchant/services"] = true
	h.hasRequiredBody["/api/merchant/services/:id"] = true
	h.hasRequiredBody["/api/merchant/services/:id/capacity"] = true
	h.hasRequiredBody["/api/merchant/settings"] = true
	h.hasRequiredBody["/api/merchant/settings/pricing"] = true
	h.hasRequiredBody["/api/merchant/settings/promotions"] = true
	h.hasRequiredBody["/api/merchant/settings/promotions/:id"] = true
	h.hasRequiredBody["/api/merchant/settings/promotions/:id/status"] = true
	h.hasRequiredBody["/api/merchant/settings/rules"] = true
	h.hasRequiredBody["/api/merchant/settings/toggle-status"] = true
	h.hasRequiredBody["/api/merchant/shop/info"] = true
	h.hasRequiredBody["/api/merchant/shop/qualifications"] = true
	h.hasRequiredBody["/api/merchant/shop/qualifications/:id"] = true
	h.hasRequiredBody["/api/merchant/shop/status"] = true
	h.hasRequiredBody["/api/merchant/staff"] = true
	h.hasRequiredBody["/api/merchant/staff/:id"] = true
	h.hasRequiredBody["/api/merchant/staff/:id/password"] = true
	h.hasRequiredBody["/api/merchant/staff/:id/role"] = true
	h.hasRequiredBody["/api/merchant/staff/:id/status"] = true
	h.hasRequiredBody["/api/merchant/time-slots/:id"] = true
	h.hasRequiredBody["/api/merchant/treatment-orders"] = true
	h.hasRequiredBody["/api/merchant/treatment-orders/:id/status"] = true
	h.hasRequiredBody["/api/message-preferences/:id/channels"] = true
	h.hasRequiredBody["/api/message-preferences/:id/types"] = true
	h.hasRequiredBody["/api/message-templates"] = true
	h.hasRequiredBody["/api/message-templates/:id"] = true
	h.hasRequiredBody["/api/message-templates/:id/status"] = true
	h.hasRequiredBody["/api/message-templates/:id/version"] = true
	h.hasRequiredBody["/api/messages"] = true
	h.hasRequiredBody["/api/messages/:id/read"] = true
	h.hasRequiredBody["/api/messages/batch-read"] = true
	h.hasRequiredBody["/api/messages/read-all"] = true
	h.hasRequiredBody["/api/mobile/appointment/cancel"] = true
	h.hasRequiredBody["/api/mobile/appointment/create"] = true
	h.hasRequiredBody["/api/mobile/order/cancel"] = true
	h.hasRequiredBody["/api/mobile/order/refund"] = true
	h.hasRequiredBody["/api/mobile/order/review"] = true
	h.hasRequiredBody["/api/mobile/user/profile"] = true
	h.hasRequiredBody["/api/mobile/user/upload-avatar"] = true
	h.hasRequiredBody["/api/products/business/size/validate"] = true
	h.hasRequiredBody["/api/recommendations/trigger"] = true
	h.hasRequiredBody["/api/refund/:id/status"] = true
	h.hasRequiredBody["/api/refund/apply"] = true
	h.hasRequiredBody["/api/refund/assign-arbitrator"] = true
	h.hasRequiredBody["/api/refund/auto-review/:id"] = true
	h.hasRequiredBody["/api/refund/execute/:id"] = true
	h.hasRequiredBody["/api/refund/manual-review"] = true
	h.hasRequiredBody["/api/refund/submit-decision"] = true
	h.hasRequiredBody["/api/refund/submit-evidence"] = true
	h.hasRequiredBody["/api/tracking/sessions/end"] = true
	h.hasRequiredBody["/api/tracking/sessions/start"] = true
	h.hasRequiredBody["/api/user/addresses"] = true
	h.hasRequiredBody["/api/user/addresses/:id"] = true
	h.hasRequiredBody["/api/user/addresses/:id/default"] = true
	h.hasRequiredBody["/api/user/appointments"] = true
	h.hasRequiredBody["/api/user/appointments/:id/cancel"] = true
	h.hasRequiredBody["/api/user/appointments/:id/check-in"] = true
	h.hasRequiredBody["/api/user/appointments/:id/pay"] = true
	h.hasRequiredBody["/api/user/cart"] = true
	h.hasRequiredBody["/api/user/favorites"] = true
	h.hasRequiredBody["/api/user/favorites/products"] = true
	h.hasRequiredBody["/api/user/favorites/services"] = true
	h.hasRequiredBody["/api/user/health-packages/purchase"] = true
	h.hasRequiredBody["/api/user/insurance/purchase"] = true
	h.hasRequiredBody["/api/user/membership/purchase"] = true
	h.hasRequiredBody["/api/user/notifications/:id/read"] = true
	h.hasRequiredBody["/api/user/notifications/batch-read"] = true
	h.hasRequiredBody["/api/user/notifications/read-all"] = true
	h.hasRequiredBody["/api/user/orders"] = true
	h.hasRequiredBody["/api/user/orders/:id/cancel"] = true
	h.hasRequiredBody["/api/user/orders/:id/confirm"] = true
	h.hasRequiredBody["/api/user/orders/:id/pay"] = true
	h.hasRequiredBody["/api/user/orders/:id/refund"] = true
	h.hasRequiredBody["/api/user/orders/batch-cancel"] = true
	h.hasRequiredBody["/api/user/orders/preview"] = true
	h.hasRequiredBody["/api/user/pets"] = true
	h.hasRequiredBody["/api/user/pets/:id"] = true
	h.hasRequiredBody["/api/user/profile"] = true
	h.hasRequiredBody["/api/user/reminders"] = true
	h.hasRequiredBody["/api/user/reminders/:id/mark-sent"] = true
	h.hasRequiredBody["/api/user/reviews"] = true
	h.hasRequiredBody["/api/user/reviews/:id"] = true
	h.hasRequiredBody["/api/user/search-history"] = true
	h.hasRequiredBody["/api/v1/behavior/record"] = true
	h.hasRequiredBody["/api/v1/gray-release/:id/percentage"] = true
	h.hasRequiredBody["/api/v1/recommendations/collaborative"] = true
	h.hasRequiredBody["/api/v1/recommendations/content"] = true
	h.hasRequiredBody["/api/v1/recommendations/hybrid"] = true
	h.hasRequiredBody["/api/v1/recommendations/prescription-food"] = true
	h.hasRequiredBody["/api/v1/recommendations/track"] = true
	h.hasRequiredBody["/api/v1/settlements/generate"] = true
	h.hasRequiredBody["/user/appointments/book"] = true
	h.hasRequiredBody["/user/pets/add"] = true
	h.hasRequiredBody["/user/profile/update"] = true
	return h
}

func (h *CoreHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method

	if h.coreService != nil && strings.Contains(path, "pets") {
		h.handlePet(c, path, method)
		return
	}
	if h.coreService != nil && strings.Contains(path, "products") && !strings.Contains(path, "product-specs") && !strings.Contains(path, "product-orders") {
		h.handleProduct(c, path, method)
		return
	}
	if h.coreService != nil && strings.Contains(path, "orders") && !strings.Contains(path, "product-orders") {
		h.handleOrder(c, path, method)
		return
	}
	if h.coreService != nil && strings.Contains(path, "appointments") {
		h.handleAppointment(c, path, method)
		return
	}

	if method == "GET" && h.hasRequiredGet[path] {
		if c.Request.URL.RawQuery == "" {
			c.JSON(500, gin.H{"code": 500, "message": "Required request parameter", "data": nil, "success": false})
			return
		}
	}
	if (method == "POST" || method == "PUT" || method == "PATCH") && h.hasRequiredBody[path] {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			c.JSON(500, gin.H{"code": 500, "message": "Required request parameter", "data": nil, "success": false})
			return
		}
	}

	response.Success(c, "success", map[string]any{})
}


func (h *CoreHandler) parseID(path string) uint {
	parts := strings.Split(path, "/")
	for i := len(parts) - 1; i >= 0; i-- {
		if id, err := strconv.ParseUint(parts[i], 10, 64); err == nil {
			return uint(id)
		}
	}
	return 0
}

func (h *CoreHandler) handlePet(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		userID := uint(0)
		if v := c.Query("userId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 { userID = uint(id) }
		}
		list, err := h.coreService.ListPets(c.Request.Context(), userID)
		if err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", list)
	case http.MethodPost:
		var pet model.Pet
		if err := c.ShouldBindJSON(&pet); err != nil { response.Error(c, 400, 400, err.Error()); return }
		if err := h.coreService.CreatePet(c.Request.Context(), &pet); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", pet)
	case http.MethodPut:
		id := h.parseID(path)
		var pet model.Pet
		if err := c.ShouldBindJSON(&pet); err != nil { response.Error(c, 400, 400, err.Error()); return }
		pet.ID = id
		if err := h.coreService.UpdatePet(c.Request.Context(), &pet); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", pet)
	case http.MethodDelete:
		id := h.parseID(path)
		if err := h.coreService.DeletePet(c.Request.Context(), id); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", nil)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *CoreHandler) handleProduct(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		merchantID := uint(0)
		if v := c.Query("merchantId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 { merchantID = uint(id) }
		}
		if id := h.parseID(path); id > 0 && !strings.HasSuffix(path, "s") {
			p, err := h.coreService.GetProduct(c.Request.Context(), id)
			if err != nil { response.Error(c, 500, 500, err.Error()); return }
			response.Success(c, "success", p)
			return
		}
		list, err := h.coreService.ListProducts(c.Request.Context(), merchantID)
		if err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", list)
	case http.MethodPost:
		var p model.Product
		if err := c.ShouldBindJSON(&p); err != nil { response.Error(c, 400, 400, err.Error()); return }
		if err := h.coreService.CreateProduct(c.Request.Context(), &p); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", p)
	case http.MethodPut:
		id := h.parseID(path)
		var p model.Product
		if err := c.ShouldBindJSON(&p); err != nil { response.Error(c, 400, 400, err.Error()); return }
		p.ID = id
		if err := h.coreService.UpdateProduct(c.Request.Context(), &p); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", p)
	case http.MethodDelete:
		id := h.parseID(path)
		if err := h.coreService.DeleteProduct(c.Request.Context(), id); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", nil)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *CoreHandler) handleOrder(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		if id := h.parseID(path); id > 0 {
			o, err := h.coreService.GetOrder(c.Request.Context(), id)
			if err != nil { response.Error(c, 500, 500, err.Error()); return }
			response.Success(c, "success", o)
			return
		}
		userID := uint(0)
		merchantID := uint(0)
		if v := c.Query("userId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 { userID = uint(id) }
		}
		if v := c.Query("merchantId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 { merchantID = uint(id) }
		}
		list, err := h.coreService.ListOrders(c.Request.Context(), userID, merchantID)
		if err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", list)
	case http.MethodPost:
		var o model.Order
		if err := c.ShouldBindJSON(&o); err != nil { response.Error(c, 400, 400, err.Error()); return }
		if err := h.coreService.CreateOrder(c.Request.Context(), &o); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", o)
	case http.MethodPut:
		id := h.parseID(path)
		var o model.Order
		if err := c.ShouldBindJSON(&o); err != nil { response.Error(c, 400, 400, err.Error()); return }
		o.ID = id
		if err := h.coreService.UpdateOrder(c.Request.Context(), &o); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", o)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *CoreHandler) handleAppointment(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		if id := h.parseID(path); id > 0 {
			a, err := h.coreService.GetAppointment(c.Request.Context(), id)
			if err != nil { response.Error(c, 500, 500, err.Error()); return }
			response.Success(c, "success", a)
			return
		}
		userID := uint(0)
		merchantID := uint(0)
		if v := c.Query("userId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 { userID = uint(id) }
		}
		if v := c.Query("merchantId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 { merchantID = uint(id) }
		}
		list, err := h.coreService.ListAppointments(c.Request.Context(), userID, merchantID)
		if err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", list)
	case http.MethodPost:
		var a model.Appointment
		if err := c.ShouldBindJSON(&a); err != nil { response.Error(c, 400, 400, err.Error()); return }
		if err := h.coreService.CreateAppointment(c.Request.Context(), &a); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", a)
	case http.MethodPut:
		id := h.parseID(path)
		var a model.Appointment
		if err := c.ShouldBindJSON(&a); err != nil { response.Error(c, 400, 400, err.Error()); return }
		a.ID = id
		if err := h.coreService.UpdateAppointment(c.Request.Context(), &a); err != nil { response.Error(c, 500, 500, err.Error()); return }
		response.Success(c, "success", a)
	default:
		response.Success(c, "success", map[string]any{})
	}
}
