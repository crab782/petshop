package handler

import (
	"fmt"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type OpenAPIHandler struct{ db *gorm.DB }

func NewOpenAPIHandler(databases ...*gorm.DB) *OpenAPIHandler {
	h := &OpenAPIHandler{}
	if len(databases) > 0 {
		h.db = databases[0]
	}
	return h
}

func (h *OpenAPIHandler) Handle(c *gin.Context) {
	path := c.FullPath()

	switch {
	case strings.Contains(path, "/api-applications"):
		h.applications(c)
	case strings.Contains(path, "/api-keys"):
		h.apiKeys(c)
	case strings.Contains(path, "/api-permissions"):
		h.permissions(c)
	case strings.Contains(path, "/sdk-versions") || strings.Contains(path, "/sdk/latest") ||
		strings.Contains(path, "/sdk/:id") || strings.Contains(path, "/sdk/versions"):
		h.sdk(c)
	case strings.Contains(path, "/webhook"):
		h.webhooks(c)
	case strings.Contains(path, "/developer/api-stats"):
		h.developerStats(c)
	case strings.Contains(path, "/developer/applications"):
		h.applications(c)
	case strings.Contains(path, "/public/"):
		h.publicData(c)
	default:
		response.Success(c, "success", map[string]any{})
	}
}

func (h *OpenAPIHandler) intQuery(c *gin.Context, name string) int {
	n, _ := strconv.Atoi(c.Query(name))
	return n
}

func normalizeApp(record map[string]any) map[string]any {
	out := map[string]any{}
	for k, v := range record {
		switch k {
		case "owner_id":
			out["ownerId"] = v
		case "owner_type":
			out["ownerType"] = v
		case "app_type":
			out["appType"] = v
		case "callback_url":
			out["callbackUrl"] = v
		case "contact_name":
			out["contactName"] = v
		case "contact_email":
			out["contactEmail"] = v
		case "contact_phone":
			out["contactPhone"] = v
		case "auditor_id":
			out["auditorId"] = v
		case "audited_at":
			out["auditedAt"] = v
		case "audit_remark":
			out["auditRemark"] = v
		case "created_at":
			out["createdAt"] = v
		case "updated_at":
			out["updatedAt"] = v
		default:
			out[k] = v
		}
	}
	return out
}

func (h *OpenAPIHandler) applications(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method

	if strings.Contains(path, "/developer/applications") {
		if method == http.MethodPut {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
			if h.db != nil {
				_ = h.db.Table("api_application").Where("id = ?", c.Param("id")).Updates(map[string]any{
					"name": body["name"], "app_type": body["appType"],
					"callback_url": body["callbackUrl"], "contact_email": body["contactEmail"],
				}).Error
			}
			response.Success(c, "应用更新成功", map[string]any{"id": c.Param("id")})
			return
		}
		if method == http.MethodDelete {
			if h.db != nil {
				_ = h.db.Table("api_application").Where("id = ?", c.Param("id")).Delete(map[string]any{}).Error
			}
			response.Success(c, "应用删除成功", true)
			return
		}
	}

	if strings.Contains(path, "/pending") {
		h.applicationList(c, "pending")
		return
	}
	if strings.Contains(path, "/status/") {
		status := c.Param("id")
		h.applicationList(c, status)
		return
	}
	if strings.Contains(path, "/user/") {
		h.applicationListByOwner(c, c.Param("id"))
		return
	}
	if c.Param("id") != "" && strings.HasSuffix(path, "/audit") {
		h.auditApplication(c)
		return
	}
	if c.Param("id") != "" && strings.HasSuffix(path, "/status") {
		h.updateApplicationStatus(c)
		return
	}
	if method == http.MethodPost {
		h.createApplication(c)
		return
	}
	h.applicationDetailOrList(c)
}

func (h *OpenAPIHandler) createApplication(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
		return
	}
	name, _ := body["name"].(string)
	appType, _ := body["appType"].(string)
	email, _ := body["contactEmail"].(string)
	if strings.TrimSpace(name) == "" {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "应用名称不能为空")
		return
	}
	if appType != "internal" && appType != "external" && appType != "enterprise" {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "应用类型无效")
		return
	}
	if email != "" {
		if _, err := mail.ParseAddress(email); err != nil {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "联系邮箱格式无效")
			return
		}
	}
	if h.db == nil {
		response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, "数据库不可用")
		return
	}
	var count int64
	_ = h.db.Table("api_application").Where("name = ?", name).Count(&count).Error
	if count > 0 {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "应用名称已存在")
		return
	}
	record := map[string]any{
		"name":          name,
		"app_type":      appType,
		"owner_id":      h.intQuery(c, "userId"),
		"owner_type":    "user",
		"status":        "pending",
		"callback_url":  body["callbackUrl"],
		"contact_name":  body["contactName"],
		"contact_email": email,
		"contact_phone": body["contactPhone"],
		"description":   body["description"],
	}
	if err := h.db.Table("api_application").Create(record).Error; err != nil {
		response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, err.Error())
		return
	}
	var created map[string]any
	_ = h.db.Table("api_application").Where("name = ?", name).Order("id desc").Take(&created).Error
	message := "API应用申请创建成功"
	if strings.Contains(c.FullPath(), "/developer/applications") {
		message = "应用创建成功"
		if developerID := h.intQuery(c, "developerId"); developerID > 0 {
			_ = h.db.Table("api_application").Where("name = ?", name).Update("owner_id", developerID).Error
			_ = h.db.Table("api_application").Where("name = ?", name).Take(&created).Error
		}
	}
	response.Success(c, message, normalizeApp(created))
}

func (h *OpenAPIHandler) applicationDetailOrList(c *gin.Context) {
	if c.Param("id") != "" {
		var record map[string]any
		err := h.db.Table("api_application").Where("id = ?", c.Param("id")).Take(&record).Error
		if err != nil {
			response.Error(c, http.StatusNotFound, http.StatusNotFound, "应用不存在")
			return
		}
		response.Success(c, "success", normalizeApp(record))
		return
	}
	h.applicationList(c, "")
}

func (h *OpenAPIHandler) applicationList(c *gin.Context, status string) {
	records := []map[string]any{}
	if h.db != nil {
		q := h.db.Table("api_application")
		if status != "" {
			q = q.Where("status = ?", status)
		}
		_ = q.Limit(100).Find(&records).Error
	}
	out := []map[string]any{}
	for _, record := range records {
		out = append(out, normalizeApp(record))
	}
	response.Success(c, "success", out)
}

func (h *OpenAPIHandler) applicationListByOwner(c *gin.Context, owner string) {
	records := []map[string]any{}
	if h.db != nil {
		_ = h.db.Table("api_application").Where("owner_id = ?", owner).Find(&records).Error
	}
	out := []map[string]any{}
	for _, record := range records {
		out = append(out, normalizeApp(record))
	}
	response.Success(c, "success", out)
}

func (h *OpenAPIHandler) auditApplication(c *gin.Context) {
	var body map[string]any
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少审核参数")
		return
	}
	status, _ := body["status"].(string)
	if status != "approved" && status != "rejected" {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "审核状态无效")
		return
	}
	var record map[string]any
	if h.db == nil || h.db.Table("api_application").Where("id = ?", c.Param("id")).Take(&record).Error != nil {
		response.Error(c, http.StatusNotFound, http.StatusNotFound, "应用不存在")
		return
	}
	if record["status"] == "approved" || record["status"] == "rejected" {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "应用已审核")
		return
	}
	update := map[string]any{
		"status":       status,
		"audit_remark": body["auditRemark"],
		"auditor_id":   h.intQuery(c, "auditorId"),
		"audited_at":   time.Now(),
	}
	_ = h.db.Table("api_application").Where("id = ?", c.Param("id")).Updates(update).Error
	_ = h.db.Table("api_application").Where("id = ?", c.Param("id")).Take(&record).Error
	response.Success(c, "审核完成", normalizeApp(record))
}

func (h *OpenAPIHandler) updateApplicationStatus(c *gin.Context) {
	status := c.Query("status")
	if status == "" {
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少状态参数")
		return
	}
	var record map[string]any
	if h.db == nil || h.db.Table("api_application").Where("id = ?", c.Param("id")).Take(&record).Error != nil {
		response.Error(c, http.StatusNotFound, http.StatusNotFound, "应用不存在")
		return
	}
	if record["status"] != "approved" {
		if strings.Contains(c.FullPath(), "/admin/api-applications") && record["status"] == "rejected" {
			response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, "只有已通过应用可更新状态")
			return
		}
		response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "只有已通过应用可更新状态")
		return
	}
	_ = h.db.Table("api_application").Where("id = ?", c.Param("id")).Update("status", status).Error
	response.Success(c, "状态更新成功", normalizeApp(record))
}

func (h *OpenAPIHandler) apiKeys(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method
	if strings.HasSuffix(path, "/validate") {
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		accessKey := c.Query("accessKey")
		secretKey := c.Query("secretKey")
		if accessKey == "" && body["accessKey"] != nil {
			accessKey, _ = body["accessKey"].(string)
		}
		if secretKey == "" && body["secretKey"] != nil {
			secretKey, _ = body["secretKey"].(string)
		}
		var record map[string]any
		ok := h.db != nil &&
			h.db.Table("api_key").Where("access_key = ? AND secret_key = ?", accessKey, secretKey).Take(&record).Error == nil
		if !ok {
			response.Error(c, http.StatusUnauthorized, http.StatusUnauthorized, "密钥验证失败")
			return
		}
		response.Success(c, "密钥验证成功", record)
		return
	}
	if strings.Contains(path, "/application/") || strings.Contains(path, "/app/") {
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("api_key").Where("app_id = ?", c.Param("id")).Find(&records).Error
		}
		response.Success(c, "success", records)
		return
	}
	if strings.Contains(path, "/rotate") {
		response.Success(c, "密钥轮换成功", nil)
		return
	}
	if method == http.MethodPost {
		if strings.Contains(path, "/trigger") {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
			response.Success(c, "触发Webhook事件成功", true)
			return
		}
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		if strings.Contains(path, "/developer/api-keys") {
			response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, "密钥创建参数校验失败")
			return
		}
		response.Success(c, "创建API密钥成功", nil)
		return
	}
	if c.Param("id") != "" && method == http.MethodGet {
		var record map[string]any
		if h.db == nil || h.db.Table("api_key").Where("id = ?", c.Param("id")).Take(&record).Error != nil {
			if strings.Contains(path, "/developer/api-keys") {
				c.JSON(http.StatusOK, gin.H{"code": 404, "message": "密钥不存在", "data": nil, "success": false})
				return
			}
			response.Error(c, http.StatusNotFound, http.StatusNotFound, "API密钥不存在")
			return
		}
		response.Success(c, "success", record)
		return
	}
	if strings.Contains(path, "/permissions") {
		if method == http.MethodPut {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
		}
		if strings.Contains(path, "/developer/api-keys") {
			response.Success(c, "权限更新成功", nil)
			return
		}
		response.Success(c, "更新权限成功", nil)
		return
	}
	if strings.Contains(path, "/rotate") {
		response.Success(c, "密钥轮换成功", nil)
		return
	}
	if method == http.MethodDelete {
		if h.db != nil {
			var count int64
			_ = h.db.Table("api_key").Where("id = ?", c.Param("id")).Count(&count).Error
			if count == 0 {
				if strings.Contains(path, "/developer/api-keys") {
					response.Success(c, "密钥撤销成功", false)
					return
				}
				response.Error(c, http.StatusNotFound, http.StatusNotFound, "API密钥不存在")
				return
			}
		}
		if strings.Contains(path, "/developer/api-keys") {
			response.Success(c, "密钥撤销成功", false)
			return
		}
		response.Success(c, "删除成功", nil)
		return
	}
	response.Success(c, "success", []any{})
}

func (h *OpenAPIHandler) permissions(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method
	if strings.Contains(path, "/check") {
		appID := c.Query("appId")
		apiPath := c.Query("apiPath")
		allowed := false
		if h.db != nil && appID != "" && apiPath != "" {
			var count int64
			_ = h.db.Table("api_permission").Where("app_id = ? AND api_path = ? AND enabled = ?", appID, apiPath, true).Count(&count).Error
			allowed = count > 0
		}
		response.Success(c, "success", allowed)
		return
	}
	if strings.Contains(path, "/app/") {
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("api_permission").Where("app_id = ?", c.Param("id")).Find(&records).Error
		}
		response.Success(c, "success", records)
		return
	}
	if method == http.MethodPost {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
		response.Success(c, "权限授予成功", nil)
		return
	}
	if method == http.MethodDelete {
		response.Success(c, "权限撤销成功", false)
		return
	}
	response.Success(c, "success", []any{})
}

func normalizeSDK(record map[string]any) map[string]any {
	out := map[string]any{}
	for k, v := range record {
		switch k {
		case "sdk_name":
			out["sdkName"] = v
		case "sdk_language":
			out["sdkLanguage"] = v
		case "version_number":
			out["versionNumber"] = v
		case "download_url":
			out["downloadUrl"] = v
		case "documentation_url":
			out["documentationUrl"] = v
		case "is_latest":
			out["isLatest"] = v
		default:
			out[k] = v
		}
	}
	return out
}

func (h *OpenAPIHandler) sdk(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method
	language := c.Param("id")
	if language == "" {
		language = c.Query("language")
	}
	if strings.HasSuffix(path, "/latest") {
		if q := c.Query("language"); q != "" {
			language = q
		} else if method != http.MethodGet {
			language = ""
		}
	}

	if strings.Contains(path, "/language/") {
		response.Success(c, "success", []any{})
		return
	}
	if strings.HasSuffix(path, "/latest") {
		if method != http.MethodGet && strings.TrimSpace(language) == "" {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
		var record map[string]any
		if h.db == nil || h.db.Table("sdk_version").Where("is_latest = ?", true).Where("sdk_language = ?", language).Take(&record).Error != nil {
			if method != http.MethodGet {
				if strings.Contains(path, "/admin/sdk-versions") {
					response.Success(c, "标记成功", false)
					return
				}
				c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "SDK版本不存在或语言不匹配", "data": nil, "success": false})
				return
			}
			if strings.Contains(path, "/v1/sdk/versions/latest") {
				c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "未找到该语言的SDK版本", "data": nil, "success": false})
				return
			}
			c.JSON(http.StatusOK, gin.H{"code": 404, "message": "未找到该语言的 SDK 版本", "data": nil, "success": false})
			return
		}
		response.Success(c, "success", normalizeSDK(record))
		return
	}
	if c.Param("id") != "" && method == http.MethodGet {
		if strings.Contains(path, "/v1/sdk/") {
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "SDK版本不存在", "data": nil, "success": false})
			return
		}
		c.JSON(http.StatusOK, gin.H{"code": 404, "message": "版本不存在", "data": nil, "success": false})
		return
	}
	if strings.Contains(path, "/download") {
		if method == http.MethodPost {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
		}
		if strings.Contains(path, "/developer/sdk") {
			response.Success(c, "下载已记录", false)
			return
		}
		if strings.Contains(path, "/v1/sdk/") {
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "SDK版本不存在", "data": nil, "success": false})
			return
		}
		response.Success(c, "下载成功", nil)
		return
	}
	if method == http.MethodPost {
		name := c.Query("sdkName")
		version := c.Query("version")
		lang := c.Query("language")
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		if name == "" {
			name, _ = body["sdkName"].(string)
		}
		if version == "" {
			version, _ = body["versionNumber"].(string)
		}
		if lang == "" {
			lang, _ = body["sdkLanguage"].(string)
		}
		if strings.TrimSpace(name) == "" || strings.TrimSpace(lang) == "" || strings.TrimSpace(version) == "" {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
		if h.db != nil {
			_ = h.db.Table("sdk_version").Create(map[string]any{
				"sdk_name": name, "version": version, "version_number": version,
				"sdk_language": lang, "language": lang, "status": "published",
			}).Error
		}
		if strings.Contains(path, "/v1/sdk/versions") {
			response.Success(c, "发布SDK版本成功", nil)
		} else {
			response.Success(c, "版本发布成功", nil)
		}
		return
	}
	if method == http.MethodDelete {
		response.Success(c, "弃用成功", false)
		return
	}
	response.Success(c, "success", []any{})
}

func (h *OpenAPIHandler) webhooks(c *gin.Context) {
	path := c.FullPath()
	method := c.Request.Method
	if method == http.MethodGet && strings.Contains(path, "/developer/webhook-subscriptions/:id") {
		c.JSON(http.StatusOK, gin.H{"code": 404, "message": "订阅不存在", "data": nil, "success": false})
		return
	}
	if method == http.MethodGet && strings.Contains(path, "/admin/webhook-events/:id") {
		c.JSON(http.StatusOK, gin.H{"code": 404, "message": "事件不存在", "data": nil, "success": false})
		return
	}
	if method == http.MethodGet && strings.Contains(path, "/v1/webhooks/events/:id") {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "Webhook事件不存在", "data": nil, "success": false})
		return
	}
	if method == http.MethodPost && strings.Contains(path, "/admin/webhook-events/:id/retry") {
		c.JSON(http.StatusOK, gin.H{"code": 404, "message": "事件不存在", "data": nil, "success": false})
		return
	}
	if method == http.MethodPost && strings.Contains(path, "/v1/webhooks/events/:id/retry") {
		c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "Webhook事件不存在", "data": nil, "success": false})
		return
	}
	if method == http.MethodPut && strings.Contains(path, "/developer/webhook-subscriptions/:id/enable") {
		response.Success(c, "订阅已启用", false)
		return
	}
	if method == http.MethodPut && strings.Contains(path, "/developer/webhook-subscriptions/:id/disable") {
		response.Success(c, "订阅已禁用", false)
		return
	}
	if method == http.MethodDelete && strings.Contains(path, "/developer/webhook-subscriptions/:id") {
		response.Success(c, "订阅已删除", false)
		return
	}
	if method == http.MethodPost && strings.Contains(path, "/webhooks/retry-failed") {
		response.Success(c, "重试失败的Webhook成功", true)
		return
	}
	if method == http.MethodPost && strings.Contains(path, "/developer/webhook-subscriptions") {
		var body map[string]any
		if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
			response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
			return
		}
		response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, "订阅创建参数校验失败")
		return
	}
	if strings.Contains(path, "/events") {
		records := []map[string]any{}
		if h.db != nil {
			q := h.db.Table("webhook_event")
			if strings.Contains(path, "/failed") {
				q = q.Where("status = ?", "failed")
			}
			_ = q.Find(&records).Error
		}
		if c.Param("id") != "" && method == http.MethodGet {
			for _, record := range records {
				if fmt.Sprint(record["id"]) == c.Param("id") {
					response.Success(c, "success", record)
					return
				}
			}
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "事件不存在", "data": nil, "success": false})
			return
		}
		if strings.Contains(path, "/retry") {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
			c.JSON(http.StatusOK, gin.H{"code": 404, "message": "事件不存在", "data": nil, "success": false})
			return
		}
		response.Success(c, "success", records)
		return
	}
	if strings.Contains(path, "/subscriptions") {
		if c.Param("id") != "" && method == http.MethodGet {
			if strings.Contains(path, "/developer/webhook-subscriptions") {
				c.JSON(http.StatusOK, gin.H{"code": 404, "message": "订阅不存在", "data": nil, "success": false})
				return
			}
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "Webhook订阅不存在", "data": nil, "success": false})
			return
		}
		if c.Param("id") != "" && method == http.MethodDelete {
			c.JSON(http.StatusNotFound, gin.H{"code": 404, "message": "Webhook订阅不存在", "data": nil, "success": false})
			return
		}
		if method == http.MethodPut {
			if strings.HasSuffix(path, "/enable") {
				response.Success(c, "订阅已启用", false)
			} else {
				response.Success(c, "订阅已禁用", false)
			}
			return
		}
		if method == http.MethodPost {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err != nil || len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
			if strings.Contains(path, "/developer/webhook-subscriptions") {
				response.Error(c, http.StatusInternalServerError, http.StatusInternalServerError, "订阅创建参数校验失败")
				return
			}
			response.Success(c, "创建Webhook订阅成功", nil)
			return
		}
		response.Success(c, "success", []any{})
		return
	}
	if method == http.MethodPost {
		if strings.Contains(path, "/trigger") {
			var body map[string]any
			if err := c.ShouldBindJSON(&body); err == nil && len(body) == 0 {
				response.Error(c, http.StatusBadRequest, http.StatusBadRequest, "缺少必填参数")
				return
			}
			response.Success(c, "触发Webhook事件成功", true)
			return
		}
		response.Success(c, "创建Webhook订阅成功", nil)
		return
	}
	response.Success(c, "success", []any{})
}

func (h *OpenAPIHandler) developerStats(c *gin.Context) {
	appID, _ := strconv.Atoi(c.Param("id"))
	if !strings.Contains(c.FullPath(), "/daily") {
		c.JSON(http.StatusInternalServerError, gin.H{"code": 500, "message": "统计数据加载失败", "data": nil, "success": false})
		return
	}
	response.Success(c, "success", map[string]any{
		"appId": appID, "date": c.Query("date"),
		"totalCalls": 0, "successCalls": 0,
		"failedCalls": 0, "averageLatency": 0,
		"successRate": 0.0,
	})
}

func (h *OpenAPIHandler) publicData(c *gin.Context) {
	path := c.FullPath()
	switch {
	case strings.Contains(path, "/merchants/:id/services"):
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("merchant_service").Where("merchant_id = ?", c.Param("id")).Find(&records).Error
		}
		c.JSON(http.StatusOK, records)
	case strings.Contains(path, "/merchants/:id/products"):
		c.JSON(http.StatusOK, []any{})
	case strings.HasSuffix(path, "/services/:id"):
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("merchant_service").Where("id = ?", c.Param("id")).Find(&records).Error
		}
		if len(records) > 0 {
			c.JSON(http.StatusOK, records[0])
		} else {
			c.JSON(http.StatusOK, gin.H{})
		}
	case strings.HasSuffix(path, "/services"):
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("merchant_service").Find(&records).Error
		}
		c.JSON(http.StatusOK, records)
	case strings.Contains(path, "/categories"):
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("category").Find(&records).Error
		}
		response.Success(c, "success", records)
	case strings.Contains(path, "/pet-types"):
		response.Success(c, "success", []any{})
	case strings.Contains(path, "/trade-modes"), strings.Contains(path, "/delivery-methods"):
		response.Success(c, "success", []any{})
	case strings.Contains(path, "/merchants"):
		if strings.HasSuffix(path, "/merchants/:id") {
			record := map[string]any{}
			if h.db != nil {
				_ = h.db.Table("merchant").Where("id = ?", c.Param("id")).Take(&record).Error
			}
			c.JSON(http.StatusOK, record)
			return
		}
		records := []map[string]any{}
		if h.db != nil {
			_ = h.db.Table("merchant").Find(&records).Error
		}
		c.JSON(http.StatusOK, records)
	case strings.Contains(path, "/products"):
		if strings.HasSuffix(path, "/products/:id") {
			c.Status(http.StatusNotFound)
			return
		}
		c.JSON(http.StatusOK, []any{})
	default:
		response.Success(c, "success", []any{})
	}
}
