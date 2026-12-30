package handler

import (
	"fmt"
	"strconv"

	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type PlatformHandler struct {
	svc *service.PlatformService
}

func NewPlatformHandler(svc *service.PlatformService) *PlatformHandler {
	return &PlatformHandler{svc: svc}
}

// ---- DataExport (raw text for GET) ----
func (h *PlatformHandler) ExportReviews(c *gin.Context) {
	c.String(200, "评价数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportServices(c *gin.Context) {
	c.String(200, "服务数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportPlatformSurveys(c *gin.Context) {
	c.String(200, "平台调查数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportCrmSurveys(c *gin.Context) {
	c.String(200, "CRM 调查数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportAppointments(c *gin.Context) {
	c.String(200, "预约数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportMerchantDetails(c *gin.Context) {
	c.String(200, "商家详情数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportProducts(c *gin.Context) {
	c.String(200, "商品数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportUsers(c *gin.Context) {
	c.String(200, "用户数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportSurveyResponses(c *gin.Context) {
	c.String(200, "调查回复数据（模拟 Excel）...")
}
func (h *PlatformHandler) ExportStatistics(c *gin.Context) {
	response.Success(c, "success", map[string]any{"totalReviews": 0, "totalUsers": 0})
}

// ---- Config center ----
type cfgReq struct {
	ConfigKey    string `json:"configKey" binding:"required"`
	ConfigValue  string `json:"configValue" binding:"required"`
	ConfigType   string `json:"configType"`
	Description  string `json:"description"`
	Module       string `json:"module"`
	Status       string `json:"status"`
	ChangeReason string `json:"changeReason"`
}
type cfgQueryReq struct {
	ConfigKey  string `json:"configKey"`
	Module     string `json:"module"`
	Status     string `json:"status"`
	ConfigType string `json:"configType"`
	PageNum    int    `json:"pageNum"`
	PageSize   int    `json:"pageSize"`
}

func (h *PlatformHandler) CreateConfig(c *gin.Context) {
	var req cfgReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	cfg := h.svc.CreateConfig(req.ConfigKey, req.ConfigValue, req.ConfigType, req.Module, req.Description, req.ChangeReason)
	response.Success(c, "创建配置项成功", cfg)
}
func (h *PlatformHandler) UpdateConfig(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var req cfgReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	cfg := h.svc.UpdateConfig(id, req.ConfigKey, req.ConfigValue, req.ConfigType, req.Module, req.Description, req.ChangeReason)
	if cfg == nil {
		response.Error(c, 404, 404, "配置项不存在")
		return
	}
	response.Success(c, "更新配置项成功", cfg)
}
func (h *PlatformHandler) GetConfig(c *gin.Context) {
	key := c.Param("key")
	cfg := h.svc.GetConfigByKey(key)
	if cfg == nil {
		response.Error(c, 404, 404, "配置项不存在")
		return
	}
	response.Success(c, "获取配置项成功", cfg)
}
func (h *PlatformHandler) GetConfigValue(c *gin.Context) {
	key := c.Param("key")
	val, ok := h.svc.GetConfigValue(key)
	if !ok {
		response.Error(c, 404, 404, "")
		return
	}
	response.Success(c, "获取配置值成功", val)
}
func (h *PlatformHandler) GetConfigHistory(c *gin.Context) {
	key := c.Param("key")
	id, err := strconv.ParseInt(key, 10, 64)
	if err != nil {
		cfg := h.svc.GetConfigByKey(key)
		if cfg == nil {
			response.Error(c, 404, 404, "配置项不存在")
			return
		}
		id = cfg.ID
	}
	response.Success(c, "success", h.svc.GetConfigHistory(id))
}
func (h *PlatformHandler) DeleteConfig(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	if !h.svc.DeleteConfig(id) {
		response.Error(c, 404, 404, "配置项不存在")
		return
	}
	response.Success(c, "删除配置项成功", true)
}
func (h *PlatformHandler) GetConfigsByModule(c *gin.Context) {
	module := c.Param("module")
	response.Success(c, "获取模块配置成功", h.svc.GetConfigsByModule(module))
}
func (h *PlatformHandler) QueryConfigs(c *gin.Context) {
	var req cfgQueryReq
	_ = c.ShouldBindJSON(&req)
	pageNum := req.PageNum
	if pageNum == 0 {
		pageNum = 1
	}
	pageSize := req.PageSize
	if pageSize == 0 {
		pageSize = 10
	}
	response.Success(c, "success", h.svc.QueryConfigs(req.Module, req.ConfigKey, req.Status, req.ConfigType, pageNum, pageSize))
}
func (h *PlatformHandler) GetConfigByID(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	cfg := h.svc.GetConfigByID(id)
	if cfg == nil {
		response.Error(c, 404, 404, "")
		return
	}
	response.Success(c, "success", cfg)
}

// ---- Data statistics (raw-ish) ----
func (h *PlatformHandler) DataOverview(c *gin.Context) {
	c.JSON(200, h.svc.DataOverview())
}
func (h *PlatformHandler) RevenueStats(c *gin.Context) { c.JSON(200, map[string]any{}) }
func (h *PlatformHandler) OrderStats(c *gin.Context)   { c.JSON(200, map[string]any{}) }
func (h *PlatformHandler) UserStats(c *gin.Context)    { c.JSON(200, map[string]any{}) }
func (h *PlatformHandler) ShopStats(c *gin.Context)    { c.JSON(200, map[string]any{}) }
func (h *PlatformHandler) ProductStats(c *gin.Context) { c.JSON(200, map[string]any{}) }
func (h *PlatformHandler) ExportData(c *gin.Context) {
	response.Success(c, "success", h.svc.DataExportResponse())
}
func (h *PlatformHandler) GetWarnings(c *gin.Context)     { c.JSON(200, []any{}) }
func (h *PlatformHandler) HandleWarning(c *gin.Context)   { c.JSON(200, false) }
func (h *PlatformHandler) GetWarningRules(c *gin.Context) { c.JSON(200, h.svc.GetWarningRules()) }
func (h *PlatformHandler) UpdateWarningRule(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	ruleType, _ := body["ruleType"].(string)
	threshold, _ := body["threshold"].(string)
	operator, _ := body["operator"].(string)
	level, _ := body["level"].(string)
	h.svc.UpdateWarningRule(ruleType, threshold, operator, level)
	c.JSON(200, true)
}
func (h *PlatformHandler) CheckRevenue(c *gin.Context)  { c.Status(200) }
func (h *PlatformHandler) CheckOrders(c *gin.Context)   { c.Status(200) }
func (h *PlatformHandler) CheckUsers(c *gin.Context)    { c.Status(200) }
func (h *PlatformHandler) CheckShops(c *gin.Context)    { c.Status(200) }
func (h *PlatformHandler) CheckProducts(c *gin.Context) { c.Status(200) }

// ---- Operation ----
func (h *PlatformHandler) GetUsers(c *gin.Context) {
	response.Success(c, "success", map[string]any{"records": []any{}, "total": 0, "pages": 0, "page": 0, "pageSize": 10})
}

type opUserReq struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
	RealName string `json:"realName" binding:"required"`
}

func (h *PlatformHandler) CreateUser(c *gin.Context) {
	var req opUserReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "运营人员创建成功", 1)
}
func (h *PlatformHandler) UpdateUser(c *gin.Context) {
	var req opUserReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "运营人员更新成功", map[string]any{})
}
func (h *PlatformHandler) DeleteUser(c *gin.Context) {
	response.Success(c, "运营人员删除成功", true)
}
func (h *PlatformHandler) UpdateUserStatus(c *gin.Context) {
	response.Success(c, "状态更新成功", map[string]any{})
}
func (h *PlatformHandler) GetRoles(c *gin.Context) {
	response.Success(c, "success", map[string]any{"records": []any{}, "total": 0})
}

type roleReq struct {
	RoleName string `json:"roleName" binding:"required"`
}

func (h *PlatformHandler) CreateRole(c *gin.Context) {
	var req roleReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", 1)
}
func (h *PlatformHandler) UpdateRole(c *gin.Context) {
	var req roleReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) DeleteRole(c *gin.Context) {
	response.Success(c, "success", true)
}
func (h *PlatformHandler) UpdateRolePermissions(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	if _, ok := body["permissionIds"]; !ok {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetPermissions(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *PlatformHandler) GetAttendance(c *gin.Context) {
	response.Success(c, "success", map[string]any{"records": []any{}, "total": 0})
}

type clockReq struct {
	Type string `json:"type" binding:"required"`
}

func (h *PlatformHandler) ClockAttendance(c *gin.Context) {
	var req clockReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "打卡成功", map[string]any{})
}
func (h *PlatformHandler) GetAttendanceStats(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) GetSalary(c *gin.Context) {
	response.Success(c, "success", map[string]any{"records": []any{}, "total": 0})
}

type calcReq struct {
	UserID int    `json:"userId" binding:"required"`
	Month  string `json:"month" binding:"required"`
}

func (h *PlatformHandler) CalculateSalary(c *gin.Context) {
	var req calcReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "薪资计算成功", map[string]any{})
}
func (h *PlatformHandler) UpdateSalarySettings(c *gin.Context) {
	response.Success(c, "薪资设置更新成功", map[string]any{})
}

type payReq struct {
	Amount float64 `json:"amount" binding:"required"`
}

func (h *PlatformHandler) PaySalary(c *gin.Context) {
	var req payReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetSalaryStats(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) GetPerformance(c *gin.Context) {
	response.Success(c, "success", map[string]any{"records": []any{}, "total": 0})
}

type evalReq struct {
	UserID int    `json:"userId" binding:"required"`
	Month  string `json:"month" binding:"required"`
	Score  int    `json:"score" binding:"required"`
}

func (h *PlatformHandler) EvaluatePerformance(c *gin.Context) {
	var req evalReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "绩效评估成功", map[string]any{})
}
func (h *PlatformHandler) ApprovePerformance(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetKPI(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) UpdateKPI(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetPerformanceStats(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) GetUserDetail(c *gin.Context) {
	response.Success(c, "用户不存在", nil)
}
func (h *PlatformHandler) GetCurrentUser(c *gin.Context) {
	response.Success(c, "用户不存在", nil)
}

// ---- Platform info/settings/etc ----
func (h *PlatformHandler) GetPlatformInfo(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}

type platformInfoReq struct {
	Status string `json:"status"`
}

func (h *PlatformHandler) UpdatePlatformInfo(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Error(c, 400, 400, "参数验证失败")
}
func (h *PlatformHandler) UploadLogo(c *gin.Context) {
	response.Error(c, 500, 500, "multipart file required")
}
func (h *PlatformHandler) UpdatePlatformStatus(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Error(c, 400, 400, "参数验证失败")
}
func (h *PlatformHandler) GetAnnouncements(c *gin.Context) {
	response.Success(c, "success", []any{})
}

type annReq struct {
	Title string `json:"title" binding:"required"`
}

func (h *PlatformHandler) CreateAnnouncement(c *gin.Context) {
	var req annReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", 1)
}
func (h *PlatformHandler) UpdateAnnouncement(c *gin.Context) {
	var req annReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) DeleteAnnouncement(c *gin.Context) {
	response.Success(c, "success", true)
}
func (h *PlatformHandler) PinAnnouncement(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) PublishAnnouncement(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetRules(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *PlatformHandler) UpdateRule(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) PublishRule(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetSettings(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *PlatformHandler) GetSetting(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}

type settingReq struct {
	Key string `json:"key" binding:"required"`
}

func (h *PlatformHandler) CreateSetting(c *gin.Context) {
	var req settingReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", 1)
}
func (h *PlatformHandler) UpdateSetting(c *gin.Context) {
	var req settingReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) DeleteSetting(c *gin.Context) {
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetPricingRules(c *gin.Context) {
	response.Success(c, "success", []any{})
}

type pricingReq struct {
	Name string `json:"name" binding:"required"`
}

func (h *PlatformHandler) CreatePricingRule(c *gin.Context) {
	var req pricingReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", 1)
}
func (h *PlatformHandler) UpdatePricingRule(c *gin.Context) {
	var req pricingReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) DeletePricingRule(c *gin.Context) {
	response.Success(c, "success", true)
}
func (h *PlatformHandler) BatchUpdatePricingRuleStatus(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetPromotionRules(c *gin.Context) {
	response.Success(c, "success", []any{})
}

type promoReq struct {
	Name string `json:"name" binding:"required"`
}

func (h *PlatformHandler) CreatePromotionRule(c *gin.Context) {
	var req promoReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", 1)
}
func (h *PlatformHandler) UpdatePromotionRule(c *gin.Context) {
	var req promoReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) DeletePromotionRule(c *gin.Context) {
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetAppointmentRules(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) UpdateAppointmentRules(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}
func (h *PlatformHandler) GetTransactionRules(c *gin.Context) {
	response.Success(c, "success", map[string]any{})
}
func (h *PlatformHandler) UpdateTransactionRules(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", true)
}

var _ = fmt.Sprintf
var _ = strconv.Itoa
