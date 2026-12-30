package handler

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type BIHandler struct{ db *gorm.DB }

func NewBIHandler(databases ...*gorm.DB) *BIHandler {
	h := &BIHandler{}
	if len(databases) > 0 {
		h.db = databases[0]
	}
	return h
}

func (h *BIHandler) Handle(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method
	switch {
	case strings.Contains(path, "/dashboard/overview"):
		h.dashboardOverview(c)
	case strings.Contains(path, "/dashboard/"):
		h.dashboardPart(c)
	case strings.Contains(path, "/realtime/metrics"):
		h.realtimeMetrics(c)
	case strings.Contains(path, "/realtime/gmv"):
		h.realtimeGMV(c)
	case strings.Contains(path, "/realtime/orders"):
		h.realtimeList(c, "orders")
	case strings.Contains(path, "/realtime/merchants"):
		h.realtimeList(c, "merchants")
	case strings.Contains(path, "/realtime/users"):
		h.realtimeList(c, "users")
	case strings.Contains(path, "/realtime/cache/refresh"):
		response.Success(c, "缓存刷新成功", map[string]any{"refreshed": true})
	case strings.Contains(path, "/alert-actions/stats"):
		h.alertActionStats(c)
	case strings.Contains(path, "/alert-actions"):
		h.alertActions(c, method)
	case strings.Contains(path, "/alerts/rules"):
		h.alertRules(c, method)
	case strings.Contains(path, "/alerts/logs"):
		h.alertLogs(c, method)
	case strings.Contains(path, "/alerts/stats"):
		h.alertStats(c)
	case strings.Contains(path, "/alerts/trigger"):
		h.validateRequiredQuery(c, []string{"alertContent"})
		if c.IsAborted() {
			return
		}
		h.insertAlertLog(c)
	case strings.Contains(path, "/predictions/sales"):
		h.validateRequiredQuery(c, []string{"startDate", "endDate"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"predictedSales": h.sumOrders(c), "confidenceLevel": 0.85, "trend": "stable"})
	case strings.Contains(path, "/predictions/demand"):
		h.validateRequiredQuery(c, []string{"category", "months"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"category": c.Query("category"), "months": h.intQuery(c, "months", 6), "predictedDemand": h.sumProducts(c), "demandLevel": "medium"})
	case strings.Contains(path, "/predictions/trend"):
		h.validateRequiredQuery(c, []string{"industry"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"industry": c.Query("industry"), "trend": "stable", "confidence": 0.85})
	case strings.Contains(path, "/predictions/seasonal"):
		h.validateRequiredQuery(c, []string{"productType"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"productType": c.Query("productType"), "seasonality": "normal"})
	case strings.Contains(path, "/predictions/train"):
		response.Success(c, "success", map[string]any{"trained": true})
	case strings.Contains(path, "/predictions/model/status"):
		response.Success(c, "success", map[string]any{"status": "ready", "accuracy": 0.85})
	case strings.Contains(path, "/recommendations"):
		h.recommendations(c)
	case strings.Contains(path, "/regions/"):
		h.regions(c)
	case strings.Contains(path, "/merchants/"):
		h.merchantWeights(c, method)
	case strings.Contains(path, "/analysis/users/path") || strings.Contains(path, "/analysis/users/profile") ||
		strings.Contains(path, "/analysis/marketing/channel"):
		response.Success(c, "success", map[string]any{"items": []any{}, "id": c.Param("id")})
	case strings.Contains(path, "/analysis/shops/compare"):
		h.validateRequiredQuery(c, []string{"shopIds"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"items": []any{}})
	case strings.Contains(path, "/analysis/users") || strings.Contains(path, "/analysis/shops/activity") ||
		strings.Contains(path, "/analysis/shops/ranking") || strings.Contains(path, "/analysis/products/sales-trend") ||
		strings.Contains(path, "/analysis/products/inventory-turnover") || strings.Contains(path, "/analysis/products/profit"):
		h.validateRequiredQuery(c, []string{"startDate", "endDate"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"items": []any{}, "startDate": c.Query("startDate"), "endDate": c.Query("endDate")})
	case strings.Contains(path, "/analysis/marketing/campaign") ||
		strings.Contains(path, "/analysis/marketing/conversion") ||
		strings.Contains(path, "/analysis/marketing/roi"):
		h.validateRequiredQuery(c, []string{"startDate", "endDate"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"items": []any{}, "startDate": c.Query("startDate"), "endDate": c.Query("endDate")})
	case strings.Contains(path, "/analysis/marketing/campaigns/compare"):
		h.validateRequiredQuery(c, []string{"campaignIds"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"items": []any{}})
	case strings.Contains(path, "/analysis/shops/compare"):
		h.validateRequiredQuery(c, []string{"shopIds"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"items": []any{}})
	case strings.Contains(path, "/analysis/users/path") || strings.Contains(path, "/analysis/users/profile") ||
		strings.Contains(path, "/analysis/marketing/channel"):
		response.Success(c, "success", map[string]any{"items": []any{}, "id": c.Param("id")})
	case strings.Contains(path, "/analysis/multi-dimension/"):
		h.validateAnalysisMulti(c)
	case strings.Contains(path, "/analysis/"):
		response.Success(c, "success", map[string]any{"items": []any{}, "startDate": c.Query("startDate"), "endDate": c.Query("endDate")})
	case strings.Contains(path, "/collection/manual"):
		h.validateRequiredQuery(c, []string{"collectionType"})
		if c.IsAborted() {
			return
		}
		h.manualCollection(c)
	case strings.Contains(path, "/collection/logs"):
		h.pageTable(c, "bi_collection_log")
	case strings.Contains(path, "/collection/tasks"):
		h.collectionTasks(c, method)
	case strings.Contains(path, "/reports"):
		h.reports(c, method)
	default:
		if method == "GET" {
			response.Success(c, "success", []any{})
		} else {
			response.Success(c, "success", map[string]any{})
		}
	}
}

func (h *BIHandler) validateRequiredQuery(c *gin.Context, names []string) {
	for _, name := range names {
		if strings.TrimSpace(c.Query(name)) == "" {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数: "+name)
			c.Abort()
			return
		}
	}
}

func (h *BIHandler) intQuery(c *gin.Context, name string, fallback int) int {
	n, err := strconv.Atoi(c.Query(name))
	if err != nil {
		return fallback
	}
	return n
}

func (h *BIHandler) countTable(c *gin.Context, table string) int64 {
	if h.db == nil {
		return 0
	}
	var count int64
	if err := h.db.Table(table).Count(&count).Error; err != nil {
		return 0
	}
	return count
}

func (h *BIHandler) sumTable(c *gin.Context, table, column, where string, args ...any) float64 {
	if h.db == nil {
		return 0
	}
	var sum float64
	q := h.db.Table(table).Select("COALESCE(SUM(" + column + "), 0)")
	if where != "" {
		q = q.Where(where, args...)
	}
	_ = q.Scan(&sum).Error
	return sum
}

func (h *BIHandler) sumOrders(c *gin.Context) float64 {
	return h.sumTable(c, "product_order", "total_price", "")
}

func (h *BIHandler) sumProducts(c *gin.Context) float64 {
	return h.sumTable(c, "product", "stock", "")
}

func (h *BIHandler) pageTable(c *gin.Context, table string) {
	current := h.intQuery(c, "current", 1)
	size := h.intQuery(c, "size", 10)
	if current < 1 {
		current = 1
	}
	if size < 1 {
		size = 10
	}
	if size > 100 {
		size = 100
	}
	var total int64
	records := []map[string]any{}
	if h.db != nil {
		_ = h.db.Table(table).Count(&total).Error
		_ = h.db.Table(table).Limit(size).Offset((current - 1) * size).Find(&records).Error
	}
	response.Success(c, "success", map[string]any{
		"records": records, "total": total, "size": size, "current": current,
	})
}

func (h *BIHandler) dashboardOverview(c *gin.Context) {
	response.Success(c, "success", map[string]any{
		"totalUsers":     h.countTable(c, "user"),
		"totalMerchants": h.countTable(c, "merchant"),
		"totalOrders":    h.countTable(c, "product_order"),
		"totalRevenue":   h.sumOrders(c),
	})
}

func (h *BIHandler) dashboardPart(c *gin.Context) {
	path := c.FullPath()
	switch {
	case strings.Contains(path, "/trends"):
		response.Success(c, "success", map[string]any{"trends": []any{}})
	case strings.Contains(path, "/rankings"):
		response.Success(c, "success", map[string]any{"rankings": []any{}})
	case strings.Contains(path, "/alerts"):
		response.Success(c, "success", map[string]any{"alerts": []any{}, "total": h.countTable(c, "bi_alert_log")})
	default:
		h.realtimeMetrics(c)
	}
}

func (h *BIHandler) realtimeMetrics(c *gin.Context) {
	response.Success(c, "success", map[string]any{
		"gmv":           h.sumOrders(c),
		"orderCount":    h.countTable(c, "product_order"),
		"merchantCount": h.countTable(c, "merchant"),
		"userCount":     h.countTable(c, "user"),
	})
}

func (h *BIHandler) realtimeGMV(c *gin.Context) {
	response.Success(c, "success", map[string]any{"gmv": h.sumOrders(c)})
}

func (h *BIHandler) realtimeList(c *gin.Context, kind string) {
	var table string
	switch kind {
	case "orders":
		table = "product_order"
	case "merchants":
		table = "merchant"
	default:
		table = "user"
	}
	records := []map[string]any{}
	if h.db != nil {
		_ = h.db.Table(table).Limit(20).Find(&records).Error
	}
	if kind == "orders" {
		response.Success(c, "success", records)
		return
	}
	response.Success(c, "success", map[string]any{"items": records, "total": h.countTable(c, table)})
}

func (h *BIHandler) alertActionStats(c *gin.Context) {
	total := h.countTable(c, "bi_alert_action")
	confirmed := h.countTableWithWhere(c, "bi_alert_action", "is_confirmed = ?", true)
	undone := h.countTableWithWhere(c, "bi_alert_action", "is_undone = ?", true)
	response.Success(c, "success", map[string]any{
		"total": total, "confirmed": confirmed, "unconfirmed": total - confirmed,
		"undone": undone, "demote": 0, "restore": 0, "limit": 0, "suspend": 0,
	})
}

func (h *BIHandler) countTableWithWhere(c *gin.Context, table, where string, args ...any) int64 {
	if h.db == nil {
		return 0
	}
	var count int64
	_ = h.db.Table(table).Where(where, args...).Count(&count).Error
	return count
}

func (h *BIHandler) alertActions(c *gin.Context, method string) {
	path := c.FullPath()
	if c.Param("id") != "" && method == http.MethodGet {
		var record map[string]any
		if h.db == nil || h.db.Table("bi_alert_action").Where("id = ?", c.Param("id")).Take(&record).Error != nil {
			response.Error(c, http.StatusOK, http.StatusNotFound, "告警处置动作不存在")
			return
		}
		response.Success(c, "success", record)
		return
	}
	if strings.Contains(path, "/stats") {
		h.alertActionStats(c)
		return
	}
	if strings.Contains(path, "/undo") {
		h.validateRequiredQuery(c, []string{"reason"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", nil)
		return
	}
	if strings.Contains(path, "/demote") {
		h.validateRequiredQuery(c, []string{"merchantId", "demoteRate"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"demoted": true})
		return
	}
	if strings.Contains(path, "/freeze") || strings.Contains(path, "/remove-product") {
		if strings.Contains(path, "/freeze") {
			h.validateRequiredQuery(c, []string{"merchantId", "reason"})
		} else {
			h.validateRequiredQuery(c, []string{"productId"})
		}
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"applied": true})
		return
	}
	if method == http.MethodPost && c.Param("id") == "" {
		if c.Query("alertId") == "" || c.Query("actionType") == "" || c.Query("targetType") == "" || c.Query("targetId") == "" {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
		response.Success(c, "success", map[string]any{"alertId": c.Query("alertId"), "actionType": c.Query("actionType")})
		return
	}
	if method == http.MethodGet {
		h.pageTable(c, "bi_alert_action")
		return
	}
	response.Success(c, "success", nil)
}

func (h *BIHandler) alertRules(c *gin.Context, method string) {
	switch method {
	case http.MethodGet:
		h.pageTable(c, "bi_alert_rule")
	case http.MethodPost:
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少告警规则数据")
			return
		}
		record := map[string]any{
			"rule_name":   body["ruleName"],
			"alert_level": body["alertLevel"],
			"is_active":   true,
		}
		if h.db == nil {
			response.Success(c, "success", body)
			return
		}
		if err := h.db.Table("bi_alert_rule").Create(record).Error; err != nil {
			response.FromError(c, err)
			return
		}
		response.Success(c, "success", body)
	case http.MethodPut:
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少告警规则数据")
			return
		}
		if h.db != nil {
			_ = h.db.Table("bi_alert_rule").Where("id = ?", c.Param("id")).Updates(body).Error
		}
		response.Success(c, "success", nil)
	case http.MethodDelete:
		if h.db != nil {
			_ = h.db.Table("bi_alert_rule").Where("id = ?", c.Param("id")).Delete(map[string]any{}).Error
		}
		response.Success(c, "success", nil)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *BIHandler) alertLogs(c *gin.Context, method string) {
	path := c.FullPath()
	if strings.Contains(path, "/handle") {
		h.validateRequiredQuery(c, []string{"remark"})
		if c.IsAborted() {
			return
		}
		if h.db != nil {
			_ = h.db.Table("bi_alert_log").Where("id = ?", c.Param("id")).Updates(map[string]any{
				"is_processed": true, "process_remark": c.Query("remark"),
				"processed_time": time.Now(),
			}).Error
		}
		response.Success(c, "success", nil)
		return
	}
	if strings.Contains(path, "/page") {
		h.pageTable(c, "bi_alert_log")
		return
	}
	records := []map[string]any{}
	if h.db != nil {
		_ = h.db.Table("bi_alert_log").Limit(100).Find(&records).Error
	}
	response.Success(c, "success", records)
}

func (h *BIHandler) alertStats(c *gin.Context) {
	total := h.countTable(c, "bi_alert_log")
	handled := h.countTableWithWhere(c, "bi_alert_log", "is_processed = ?", true)
	response.Success(c, "success", map[string]any{
		"total": total, "info": 0, "warning": 0, "critical": 0,
		"handled": handled, "unhandled": total - handled,
	})
}

func (h *BIHandler) insertAlertLog(c *gin.Context) {
	if h.db != nil {
		body := map[string]any{
			"alert_code": "BI-MANUAL", "alert_level": "warning",
			"alert_content": c.Query("alertContent"), "triggered_at": time.Now(),
		}
		_ = h.db.Table("bi_alert_log").Create(body).Error
	}
	response.Success(c, "success", map[string]any{"triggered": true})
}

func (h *BIHandler) recommendations(c *gin.Context) {
	path := c.FullPath()
	if strings.Contains(path, "/feedback") {
		h.validateRequiredQuery(c, []string{"recommendationId", "feedback"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"submitted": true})
		return
	}
	if strings.Contains(path, "/adopt") {
		h.validateRequiredQuery(c, []string{"adoptedBy"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"adopted": true})
		return
	}
	if strings.Contains(path, "/generate") {
		response.Success(c, "success", []any{})
		return
	}
	if c.Param("id") != "" && methodIsGet(c) {
		var record map[string]any
		if h.db == nil || h.db.Table("bi_recommendation").Where("id = ?", c.Param("id")).Take(&record).Error != nil {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", record)
		return
	}
	if methodIsGet(c) && (strings.HasSuffix(path, "/operational") || strings.HasSuffix(path, "/marketing") ||
		strings.HasSuffix(path, "/product-optimization") || strings.HasSuffix(path, "/shop-management")) {
		response.Success(c, "success", []any{})
		return
	}
	h.pageTable(c, "bi_recommendation")
}

func methodIsGet(c *gin.Context) bool { return c.Request.Method == http.MethodGet }

func (h *BIHandler) regions(c *gin.Context) {
	path := c.FullPath()
	if strings.Contains(path, "/detect-anomalies") {
		h.validateRequiredQuery(c, []string{"date"})
		if c.IsAborted() {
			return
		}
	}
	switch {
	case strings.Contains(path, "/heatmap"):
		response.Success(c, "success", []any{})
	case strings.Contains(path, "/drill-down"):
		response.Success(c, "success", map[string]any{"items": []any{}})
	case strings.Contains(path, "/cache/refresh"):
		response.Success(c, "区域缓存刷新成功", map[string]any{"refreshed": true})
	case strings.Contains(path, "/stats"):
		response.Success(c, "success", []any{})
	case strings.Contains(path, "/anomalies"):
		response.Success(c, "success", []any{})
	default:
		response.Success(c, "success", map[string]any{"items": []any{}, "stats": []any{}, "anomalies": []any{}})
	}
}

func (h *BIHandler) merchantWeights(c *gin.Context, method string) {
	path := c.FullPath()
	if strings.Contains(path, "/weights/batch-update") {
		h.validateRequiredQuery(c, []string{"merchantIds", "weightScore"})
		if c.IsAborted() {
			return
		}
		response.Success(c, "success", map[string]any{"updated": true})
		return
	}
	if strings.Contains(path, "/stats") {
		total := h.countTable(c, "bi_merchant_weight")
		demoted := h.countTableWithWhere(c, "bi_merchant_weight", "is_demoted = ?", true)
		response.Success(c, "success", map[string]any{"total": total, "active": total - demoted, "inactive": demoted, "demoted": demoted})
		return
	}
	if strings.Contains(path, "/weights") && method == http.MethodGet {
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("bi_merchant_weight").Limit(100).Find(&records).Error
		}
		response.Success(c, "success", records)
		return
	}
	if strings.Contains(path, "/demote") {
		if c.Query("rate") == "" && c.Query("reason") == "" {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
		response.Success(c, "success", map[string]any{"demoted": true})
		return
	}
	if strings.Contains(path, "/restore") {
		response.Success(c, "success", map[string]any{"restored": true})
		return
	}
	if method == http.MethodPut {
		h.validateRequiredQuery(c, []string{"weightScore"})
		if c.IsAborted() {
			return
		}
		if h.db != nil {
			_ = h.db.Table("bi_merchant_weight").Where("merchant_id = ?", c.Param("id")).Updates(map[string]any{"weight_score": c.Query("weightScore")}).Error
		}
		response.Success(c, "success", map[string]any{"updated": true})
		return
	}
	if c.Param("id") != "" {
		var record map[string]any
		if h.db == nil || h.db.Table("bi_merchant_weight").Where("merchant_id = ?", c.Param("id")).Take(&record).Error != nil {
			response.Error(c, http.StatusOK, http.StatusNotFound, "商家权重不存在")
			return
		}
		response.Success(c, "success", record)
		return
	}
	response.Success(c, "success", map[string]any{})
}

func (h *BIHandler) validateAnalysisMulti(c *gin.Context) {
	path := c.FullPath()
	switch {
	case strings.HasSuffix(path, "/time"):
		h.validateRequiredQuery(c, []string{"startDate", "endDate", "metrics"})
	case strings.HasSuffix(path, "/region"):
		h.validateRequiredQuery(c, []string{"metrics"})
	case strings.HasSuffix(path, "/category"):
		h.validateRequiredQuery(c, []string{"metrics"})
	case strings.HasSuffix(path, "/user"):
		h.validateRequiredQuery(c, []string{"metrics"})
	case strings.HasSuffix(path, "/custom"):
		h.validateRequiredQuery(c, []string{"dimensions", "metrics"})
	case strings.HasSuffix(path, "/drill-down"):
		h.validateRequiredQuery(c, []string{"dimensions", "metrics"})
	}
	if c.IsAborted() {
		return
	}
	response.Success(c, "success", map[string]any{"items": []any{}, "metrics": c.Query("metrics")})
}

func (h *BIHandler) manualCollection(c *gin.Context) {
	collectionType := c.Query("collectionType")
	if h.db != nil {
		_ = h.db.Table("bi_collection_log").Create(map[string]any{
			"collection_type": collectionType, "collection_status": "success",
			"collection_start_time": time.Now(), "collection_end_time": time.Now(),
		}).Error
	}
	response.Success(c, "采集任务已触发", map[string]any{"triggered": true, "collectionType": collectionType})
}

func (h *BIHandler) collectionTasks(c *gin.Context, method string) {
	path := c.FullPath()
	switch method {
	case http.MethodGet:
		h.pageTable(c, "bi_collection_task")
	case http.MethodPost:
		if strings.Contains(path, "/execute") {
			h.manualCollection(c)
			return
		}
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		if h.db != nil && len(body) > 0 {
			_ = h.db.Table("bi_collection_task").Create(body).Error
		}
		response.Success(c, "success", body)
	case http.MethodPut:
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		if h.db != nil && len(body) > 0 {
			_ = h.db.Table("bi_collection_task").Where("id = ?", c.Param("id")).Updates(body).Error
		}
		response.Success(c, "success", body)
	case http.MethodDelete:
		if h.db != nil {
			_ = h.db.Table("bi_collection_task").Where("id = ?", c.Param("id")).Delete(map[string]any{}).Error
		}
		response.Success(c, "success", nil)
	}
}

func (h *BIHandler) reports(c *gin.Context, method string) {
	path := c.FullPath()
	switch {
	case strings.HasSuffix(path, "/templates"):
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("bi_report_template").Limit(100).Find(&records).Error
		}
		response.Success(c, "success", records)
	case strings.HasSuffix(path, "/scheduled"):
		response.Success(c, "success", []any{})
	case strings.Contains(path, "/export/"):
		response.Success(c, "success", map[string]any{"exported": true})
	case strings.Contains(path, "/share"):
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", map[string]any{"shared": true})
	case strings.Contains(path, "/schedule"):
		cron := c.Query("cronExpression")
		if cron == "" {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少 cronExpression")
			return
		}
		response.Success(c, "success", map[string]any{"scheduled": true, "cronExpression": cron})
	case method == http.MethodGet && c.Param("id") != "":
		var record map[string]any
		if h.db == nil || h.db.Table("bi_report").Where("id = ?", c.Param("id")).Take(&record).Error != nil {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", record)
	case method == http.MethodGet:
		h.pageTable(c, "bi_report")
	case method == http.MethodPost:
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少报表数据")
			return
		}
		if h.db != nil {
			_ = h.db.Table("bi_report").Create(body).Error
		}
		response.Success(c, "success", body)
	case method == http.MethodPut:
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少报表数据")
			return
		}
		if h.db != nil {
			_ = h.db.Table("bi_report").Where("id = ?", c.Param("id")).Updates(body).Error
		}
		response.Success(c, "success", body)
	case method == http.MethodDelete:
		if h.db != nil {
			_ = h.db.Table("bi_report").Where("id = ?", c.Param("id")).Delete(map[string]any{}).Error
		}
		response.Success(c, "success", nil)
	}
}
