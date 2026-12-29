package handler

import (
	"fmt"
	"strconv"

	"petshop-go/internal/dto"
	"petshop-go/internal/model"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type MonitorHandler struct {
	svc *service.MonitoringService
}

func NewMonitorHandler(svc *service.MonitoringService) *MonitorHandler {
	return &MonitorHandler{svc: svc}
}

func (h *MonitorHandler) CreateAlert(c *gin.Context) {
	var req dto.AlertCreateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	id := h.svc.CreateAlert(c.Request.Context(), req)
	response.Success(c, "告警创建成功", id)
}

func (h *MonitorHandler) CheckServiceHealth(c *gin.Context) {
	var req dto.HealthCheckRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	res := h.svc.CheckServiceHealth(c.Request.Context(), req)
	response.Success(c, "success", res)
}

type detectAnomalyQuery struct {
	MetricType string  `form:"metricType" binding:"required"`
	Threshold  float64 `form:"threshold" binding:"required"`
}

func (h *MonitorHandler) DetectAnomaly(c *gin.Context) {
	var q detectAnomalyQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	res := h.svc.DetectAnomaly(c.Request.Context(), q.MetricType, q.Threshold)
	response.Success(c, "success", res)
}

func (h *MonitorHandler) GetAlertsByStatus(c *gin.Context) {
	list := h.svc.GetAlertsByStatus(c.Request.Context(), c.Param("status"))
	response.Success(c, "success", list)
}

func (h *MonitorHandler) GetAlertByID(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("alertId"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", h.svc.GetAlertByID(c.Request.Context(), id))
}

func (h *MonitorHandler) SendAlertNotification(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("alertId"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	result := h.svc.SendAlertNotification(c.Request.Context(), id)
	msg := "通知发送失败"
	if result {
		msg = "通知发送成功"
	}
	response.Success(c, msg, result)
}

type handleAlertQuery struct {
	HandlerID    int64  `form:"handlerId" binding:"required"`
	HandlerName  string `form:"handlerName"`
	HandleRemark string `form:"handleRemark"`
	Solution     string `form:"solution"`
}

func (h *MonitorHandler) HandleAlert(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("alertId"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var q handleAlertQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	result := h.svc.HandleAlert(c.Request.Context(), id, q.HandlerID, q.HandlerName, q.HandleRemark, q.Solution)
	msg := "处理失败"
	if result {
		msg = "处理成功"
	}
	response.Success(c, msg, result)
}

type ignoreAlertQuery struct {
	HandlerID    int64  `form:"handlerId" binding:"required"`
	HandlerName  string `form:"handlerName"`
	HandleRemark string `form:"handleRemark"`
}

func (h *MonitorHandler) IgnoreAlert(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("alertId"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var q ignoreAlertQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	result := h.svc.IgnoreAlert(c.Request.Context(), id, q.HandlerID, q.HandlerName, q.HandleRemark)
	msg := "忽略失败"
	if result {
		msg = "忽略成功"
	}
	response.Success(c, msg, result)
}

func (h *MonitorHandler) GetAlertStatistics(c *gin.Context) {
	res := h.svc.GetAlertStatistics(c.Request.Context())
	response.Success(c, "success", res)
}

func (h *MonitorHandler) GetAlertsByServiceName(c *gin.Context) {
	list := h.svc.GetAlertsByServiceName(c.Request.Context(), c.Param("serviceName"))
	response.Success(c, "success", list)
}

func (h *MonitorHandler) GetAlertsByAlertLevel(c *gin.Context) {
	list := h.svc.GetAlertsByAlertLevel(c.Request.Context(), c.Param("alertLevel"))
	response.Success(c, "success", list)
}

var _ = model.MonitoringAlert{}
var _ = fmt.Sprint
