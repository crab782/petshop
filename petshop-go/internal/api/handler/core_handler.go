package handler

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"petshop-go/internal/api/middleware"
	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/apperr"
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

// Handle is the explicit fallback for core routes that still have no migration.
// Resource CRUD routes must register their dedicated handler (ListPets, GetPet,
// ListProducts, ListOrders, ...) instead of relying on path substring matching.
func (h *CoreHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method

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

	h.notImplemented(c, "接口尚未迁移（MIG-0060）")
}

func (h *CoreHandler) parseID(c *gin.Context) uint {
	if raw := c.Param("id"); raw != "" {
		if id, err := strconv.ParseUint(raw, 10, 64); err == nil {
			return uint(id)
		}
		return 0
	}
	parts := strings.Split(c.Request.URL.Path, "/")
	for i := len(parts) - 1; i >= 0; i-- {
		if id, err := strconv.ParseUint(parts[i], 10, 64); err == nil {
			return uint(id)
		}
	}
	return 0
}

// ---- Explicit resource handlers (register these directly in the router) ----

func (h *CoreHandler) routeResource(c *gin.Context, fn func()) {
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	fn()
}

func (h *CoreHandler) ListPets(c *gin.Context) {
	h.routeResource(c, func() { h.handlePet(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) GetPet(c *gin.Context) {
	h.routeResource(c, func() { h.handlePet(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) CreatePet(c *gin.Context) {
	h.routeResource(c, func() { h.handlePet(c, c.FullPath(), http.MethodPost) })
}
func (h *CoreHandler) UpdatePet(c *gin.Context) {
	h.routeResource(c, func() { h.handlePet(c, c.FullPath(), http.MethodPut) })
}
func (h *CoreHandler) DeletePet(c *gin.Context) {
	h.routeResource(c, func() { h.handlePet(c, c.FullPath(), http.MethodDelete) })
}
func (h *CoreHandler) ListProducts(c *gin.Context) {
	h.routeResource(c, func() { h.handleProduct(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) GetProduct(c *gin.Context) {
	h.routeResource(c, func() { h.handleProduct(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) CreateProduct(c *gin.Context) {
	h.routeResource(c, func() { h.handleProduct(c, c.FullPath(), http.MethodPost) })
}
func (h *CoreHandler) UpdateProduct(c *gin.Context) {
	h.routeResource(c, func() { h.handleProduct(c, c.FullPath(), http.MethodPut) })
}
func (h *CoreHandler) DeleteProduct(c *gin.Context) {
	h.routeResource(c, func() { h.handleProduct(c, c.FullPath(), http.MethodDelete) })
}
func (h *CoreHandler) ListOrders(c *gin.Context) {
	h.routeResource(c, func() { h.handleOrder(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) GetOrder(c *gin.Context) {
	h.routeResource(c, func() { h.handleOrder(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) CreateOrder(c *gin.Context) {
	h.routeResource(c, func() { h.handleOrder(c, c.FullPath(), http.MethodPost) })
}
func (h *CoreHandler) UpdateOrder(c *gin.Context) {
	h.routeResource(c, func() { h.handleOrder(c, c.FullPath(), http.MethodPut) })
}
func (h *CoreHandler) DeleteOrder(c *gin.Context) {
	h.routeResource(c, func() { h.handleOrder(c, c.FullPath(), http.MethodDelete) })
}
func (h *CoreHandler) ListAppointments(c *gin.Context) {
	h.routeResource(c, func() { h.handleAppointment(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) GetAppointment(c *gin.Context) {
	h.routeResource(c, func() { h.handleAppointment(c, c.FullPath(), http.MethodGet) })
}
func (h *CoreHandler) CreateAppointment(c *gin.Context) {
	h.routeResource(c, func() { h.handleAppointment(c, c.FullPath(), http.MethodPost) })
}
func (h *CoreHandler) UpdateAppointment(c *gin.Context) {
	h.routeResource(c, func() { h.handleAppointment(c, c.FullPath(), http.MethodPut) })
}

// ---- Dedicated handlers for routes that were previously misrouted by substring matching ----
// The Java side for these domains is Stub or has no implementation, and the Go side
// has no persisted business logic yet (MIG-0060 / MIG-0065). Return an explicit 501
// instead of reading or writing the wrong table.

func (h *CoreHandler) notImplemented(c *gin.Context, message string) {
	response.Error(c, http.StatusNotImplemented, http.StatusNotImplemented, message)
}

func coreServiceError(c *gin.Context, err error) {
	var appErr *apperr.Error
	if errors.As(err, &appErr) {
		response.Error(c, appErr.HTTPStatus, appErr.Code, appErr.Message)
		return
	}
	response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, err.Error())
}

func (h *CoreHandler) AdoptionPet(c *gin.Context) {
	h.notImplemented(c, "领养宠物接口尚未迁移（MIG-0065）")
}
func (h *CoreHandler) ProductBusiness(c *gin.Context) {
	h.notImplemented(c, "商品业务规则接口尚未迁移（MIG-0060）")
}
func (h *CoreHandler) ProductEngagement(c *gin.Context) {
	h.notImplemented(c, "商品收藏/搜索/评价/统计接口尚未迁移（MIG-0060）")
}
func (h *CoreHandler) TreatmentOrder(c *gin.Context) {
	h.notImplemented(c, "治疗订单接口尚未迁移（MIG-0060）")
}
func (h *CoreHandler) DistributionOrder(c *gin.Context) {
	h.notImplemented(c, "分销订单接口尚未迁移（MIG-0060）")
}
func (h *CoreHandler) OrderStatistics(c *gin.Context) {
	h.notImplemented(c, "订单统计接口尚未迁移（MIG-0060）")
}
func (h *CoreHandler) UserOrderAction(c *gin.Context) {
	h.notImplemented(c, "订单状态操作接口尚未迁移（MIG-0060）")
}
func (h *CoreHandler) AppointmentAction(c *gin.Context) {
	h.notImplemented(c, "预约状态操作接口尚未迁移（MIG-0060）")
}

func (h *CoreHandler) handlePet(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		if id := h.parseID(c); id > 0 {
			pet, err := h.coreService.GetPet(c.Request.Context(), id)
			if err != nil {
				response.Error(c, 500, 500, err.Error())
				return
			}
			if pet == nil {
				response.Error(c, 404, 404, "宠物不存在")
				return
			}
			response.Success(c, "success", pet)
			return
		}
		userID := uint(0)
		if v := c.Query("userId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 {
				userID = uint(id)
			}
		}
		list, err := h.coreService.ListPets(c.Request.Context(), userID)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", list)
	case http.MethodPost:
		var pet model.Pet
		if err := c.ShouldBindJSON(&pet); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		if err := h.coreService.CreatePet(c.Request.Context(), &pet); err != nil {
			coreServiceError(c, err)
			return
		}
		response.Success(c, "success", pet)
	case http.MethodPut:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		existing, err := h.coreService.GetPet(c.Request.Context(), id)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		if existing == nil {
			response.Error(c, 404, 404, "宠物不存在")
			return
		}
		var pet model.Pet
		if err := c.ShouldBindJSON(&pet); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		pet.ID = id
		pet.CreatedAt = existing.CreatedAt
		if pet.Breed == "" {
			pet.Breed = existing.Breed
		}
		if pet.Gender == "" {
			pet.Gender = existing.Gender
		}
		if pet.Gender == "" {
			pet.Gender = "male"
		}
		if pet.Age == 0 {
			pet.Age = existing.Age
		}
		if pet.Weight == 0 {
			pet.Weight = existing.Weight
		}
		if pet.Description == "" {
			pet.Description = pet.Remark
		}
		if pet.Description == "" {
			pet.Description = existing.Description
		}
		if err := h.coreService.UpdatePet(c.Request.Context(), &pet); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", pet)
	case http.MethodDelete:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		if err := h.coreService.DeletePet(c.Request.Context(), id); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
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
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 {
				merchantID = uint(id)
			}
		}
		if id := h.parseID(c); id > 0 && !strings.HasSuffix(path, "s") {
			p, err := h.coreService.GetProduct(c.Request.Context(), id)
			if err != nil {
				response.Error(c, 500, 500, err.Error())
				return
			}
			if p == nil {
				response.Error(c, 404, 404, "商品不存在")
				return
			}
			response.Success(c, "success", p)
			return
		}
		list, err := h.coreService.ListProducts(c.Request.Context(), merchantID)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", list)
	case http.MethodPost:
		var p model.Product
		if err := c.ShouldBindJSON(&p); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		if err := h.coreService.CreateProduct(c.Request.Context(), &p); err != nil {
			coreServiceError(c, err)
			return
		}
		response.Success(c, "success", p)
	case http.MethodPut:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		existing, err := h.coreService.GetProduct(c.Request.Context(), id)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		if existing == nil {
			response.Error(c, 404, 404, "商品不存在")
			return
		}
		var p model.Product
		if err := c.ShouldBindJSON(&p); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		p.ID = id
		p.CreatedAt = existing.CreatedAt
		if err := h.coreService.UpdateProduct(c.Request.Context(), &p); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", p)
	case http.MethodDelete:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		if err := h.coreService.DeleteProduct(c.Request.Context(), id); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", nil)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *CoreHandler) handleOrder(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		if id := h.parseID(c); id > 0 {
			o, err := h.coreService.GetOrder(c.Request.Context(), id)
			if err != nil {
				response.Error(c, 500, 500, err.Error())
				return
			}
			if o == nil {
				response.Error(c, 404, 404, "订单不存在")
				return
			}
			response.Success(c, "success", o)
			return
		}
		userID := uint(0)
		merchantID := uint(0)
		if v := c.Query("userId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 {
				userID = uint(id)
			}
		}
		if v := c.Query("merchantId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 {
				merchantID = uint(id)
			}
		}
		list, err := h.coreService.ListOrders(c.Request.Context(), userID, merchantID)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", list)
	case http.MethodPost:
		var o model.Order
		if err := c.ShouldBindJSON(&o); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		if err := h.coreService.CreateOrder(c.Request.Context(), &o); err != nil {
			coreServiceError(c, err)
			return
		}
		response.Success(c, "success", o)
	case http.MethodPut:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		existing, err := h.coreService.GetOrder(c.Request.Context(), id)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		if existing == nil {
			response.Error(c, 404, 404, "订单不存在")
			return
		}
		var o model.Order
		if err := c.ShouldBindJSON(&o); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		o.ID = id
		o.CreatedAt = existing.CreatedAt
		if err := h.coreService.UpdateOrder(c.Request.Context(), &o); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", o)
	case http.MethodDelete:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		if err := h.coreService.DeleteOrder(c.Request.Context(), id); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", nil)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *CoreHandler) handleAppointment(c *gin.Context, path, method string) {
	switch method {
	case http.MethodGet:
		if id := h.parseID(c); id > 0 {
			a, err := h.coreService.GetAppointment(c.Request.Context(), id)
			if err != nil {
				response.Error(c, 500, 500, err.Error())
				return
			}
			if a == nil {
				response.Error(c, 404, 404, "预约不存在")
				return
			}
			response.Success(c, "success", a)
			return
		}
		userID := uint(0)
		merchantID := uint(0)
		if v := c.Query("userId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 {
				userID = uint(id)
			}
		}
		if v := c.Query("merchantId"); v != "" {
			if id, _ := strconv.ParseUint(v, 10, 64); id > 0 {
				merchantID = uint(id)
			}
		}
		list, err := h.coreService.ListAppointments(c.Request.Context(), userID, merchantID)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", list)
	case http.MethodPost:
		var a model.Appointment
		if err := c.ShouldBindJSON(&a); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		if err := h.coreService.CreateAppointment(c.Request.Context(), &a); err != nil {
			coreServiceError(c, err)
			return
		}
		response.Success(c, "success", a)
	case http.MethodPut:
		id := h.parseID(c)
		if id == 0 {
			response.Error(c, 400, 400, "invalid id")
			return
		}
		existing, err := h.coreService.GetAppointment(c.Request.Context(), id)
		if err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		if existing == nil {
			response.Error(c, 404, 404, "预约不存在")
			return
		}
		var a model.Appointment
		if err := c.ShouldBindJSON(&a); err != nil {
			response.Error(c, 400, 400, err.Error())
			return
		}
		a.ID = id
		a.CreatedAt = existing.CreatedAt
		if a.Notes == "" {
			a.Notes = a.Remark
		}
		if a.Notes == "" {
			a.Notes = existing.Notes
		}
		if err := h.coreService.UpdateAppointment(c.Request.Context(), &a); err != nil {
			response.Error(c, 500, 500, err.Error())
			return
		}
		response.Success(c, "success", a)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

// ---- Address handlers (real implementation) ----

func (h *CoreHandler) ListAddresses(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "user" {
		response.Error(c, 401, 401, "Unauthorized")
		return
	}
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	list, err := h.coreService.ListAddresses(c.Request.Context(), id.UserID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "success", list)
}

func (h *CoreHandler) CreateAddress(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "user" {
		response.Error(c, 401, 401, "Unauthorized")
		return
	}
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	var a model.Address
	if err := c.ShouldBindJSON(&a); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	a.UserID = id.UserID
	existing, _ := h.coreService.ListAddresses(c.Request.Context(), id.UserID)
	if len(existing) == 0 {
		a.IsDefault = true
	}
	if err := h.coreService.CreateAddress(c.Request.Context(), &a); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "success", a)
}

func (h *CoreHandler) UpdateAddress(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "user" {
		response.Error(c, 401, 401, "Unauthorized")
		return
	}
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	addrID := h.parseID(c)
	if addrID == 0 {
		response.Error(c, 400, 400, "invalid id")
		return
	}
	existing, err := h.coreService.GetAddress(c.Request.Context(), addrID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	if existing == nil || existing.UserID != id.UserID {
		response.Error(c, 404, 404, "地址不存在")
		return
	}
	var a model.Address
	if err := c.ShouldBindJSON(&a); err != nil {
		response.Error(c, 400, 400, err.Error())
		return
	}
	a.ID = addrID
	a.UserID = id.UserID
	a.IsDefault = existing.IsDefault
	a.CreatedAt = existing.CreatedAt
	if err := h.coreService.UpdateAddress(c.Request.Context(), &a); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "地址更新成功", a)
}

func (h *CoreHandler) DeleteAddress(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "user" {
		response.Error(c, 401, 401, "Unauthorized")
		return
	}
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	addrID := h.parseID(c)
	if addrID == 0 {
		response.Error(c, 400, 400, "invalid id")
		return
	}
	existing, err := h.coreService.GetAddress(c.Request.Context(), addrID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	if existing == nil || existing.UserID != id.UserID {
		response.Error(c, 404, 404, "地址不存在")
		return
	}
	if err := h.coreService.DeleteAddress(c.Request.Context(), addrID); err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	response.Success(c, "地址删除成功", nil)
}

func (h *CoreHandler) SetDefaultAddress(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "user" {
		response.Error(c, 401, 401, "Unauthorized")
		return
	}
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	addrID := h.parseID(c)
	if addrID == 0 {
		response.Error(c, 400, 400, "invalid id")
		return
	}
	addr, err := h.coreService.SetDefaultAddress(c.Request.Context(), id.UserID, addrID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	if addr == nil {
		response.Error(c, 404, 404, "地址不存在")
		return
	}
	response.Success(c, "设置默认地址成功", addr)
}


func (h *CoreHandler) MobileSetDefaultAddress(c *gin.Context) {
	id, ok := middleware.GetIdentity(c)
	if !ok || id.UserType != "user" {
		response.Error(c, 401, 401, "Unauthorized")
		return
	}
	if h.coreService == nil {
		h.Handle(c)
		return
	}
	var req struct {
		AddressID uint `json:"addressId"`
	}
	if err := c.ShouldBindJSON(&req); err != nil || req.AddressID == 0 {
		response.Error(c, 400, 400, "invalid addressId")
		return
	}
	addr, err := h.coreService.SetDefaultAddress(c.Request.Context(), id.UserID, req.AddressID)
	if err != nil {
		response.Error(c, 500, 500, err.Error())
		return
	}
	if addr == nil {
		response.Error(c, 404, 404, "地址不存在")
		return
	}
	response.Success(c, "设置默认地址成功", addr)
}
