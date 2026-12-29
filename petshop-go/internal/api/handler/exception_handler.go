package handler

import (
	"strconv"

	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type ExceptionHandler struct {
	svc *service.ExceptionService
}

func NewExceptionHandler(svc *service.ExceptionService) *ExceptionHandler {
	return &ExceptionHandler{svc: svc}
}

func (h *ExceptionHandler) List(c *gin.Context) {
	response.Success(c, "success", h.svc.ListExceptions(c.Request.Context()))
}

func (h *ExceptionHandler) GetDetail(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	data, err := h.svc.GetException(c.Request.Context(), id)
	if err != nil {
		response.Error(c, 200, 500, err.Error())
		return
	}
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) Assign(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var body struct {
		HandlerID   int64  `json:"handlerId" binding:"required"`
		HandlerName string `json:"handlerName" binding:"required"`
		Remark      string `json:"remark"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	ok := h.svc.Assign(c.Request.Context(), id, body.HandlerID, body.HandlerName, body.Remark)
	msg := "分配失败"
	if ok {
		msg = "分配成功"
	}
	response.Success(c, msg, ok)
}

func (h *ExceptionHandler) Resolve(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var body struct {
		Solution    string `json:"solution" binding:"required"`
		HandlerID   int64  `json:"handlerId" binding:"required"`
		HandlerName string `json:"handlerName" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	res := h.svc.Resolve(c.Request.Context(), id, body.Solution, body.HandlerID, body.HandlerName)
	response.Success(c, "success", res)
}

func (h *ExceptionHandler) Close(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var body struct {
		Remark    string `json:"remark" binding:"required"`
		HandlerID int64  `json:"handlerId" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	h.svc.Close(c.Request.Context(), id, body.Remark, body.HandlerID)
	response.Success(c, "关闭成功", nil)
}

func (h *ExceptionHandler) Escalate(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var body struct {
		Reason string `json:"reason" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	data := h.svc.Escalate(c.Request.Context(), id, body.Reason)
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) GetPending(c *gin.Context) {
	list := h.svc.GetPendingExceptions(c.Request.Context(), c.Query("businessType"), 20)
	response.Success(c, "success", list)
}

func (h *ExceptionHandler) GetOverdue(c *gin.Context) {
	list := h.svc.GetOverdueExceptions(c.Request.Context())
	response.Success(c, "success", list)
}

func (h *ExceptionHandler) GetStatistics(c *gin.Context) {
	response.Success(c, "success", h.svc.GetStatistics(c.Request.Context()))
}

func (h *ExceptionHandler) GetProgress(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "success", h.svc.GetProgress(c.Request.Context(), id))
}

func (h *ExceptionHandler) Export(c *gin.Context) {
	var ids []int64
	if err := c.ShouldBindJSON(&ids); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	data := h.svc.ExportExceptions(c.Request.Context(), ids, c.DefaultQuery("format", "xlsx"))
	response.Success(c, "success", data)
}

// ---- Rules ----
func (h *ExceptionHandler) GetRule(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	response.Success(c, "success", h.svc.GetRule(c.Request.Context(), id))
}

func (h *ExceptionHandler) ListRules(c *gin.Context) {
	response.Success(c, "success", h.svc.ListRules(c.Request.Context()))
}

func (h *ExceptionHandler) ActiveRules(c *gin.Context) {
	response.Success(c, "success", h.svc.ActiveRules(c.Request.Context()))
}

func (h *ExceptionHandler) RuleStatistics(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	response.Success(c, "success", h.svc.RuleStatistics(c.Request.Context(), id))
}

func (h *ExceptionHandler) RuleRanking(c *gin.Context) {
	response.Success(c, "success", h.svc.RuleRanking(c.Request.Context()))
}

func (h *ExceptionHandler) RuleVersions(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	if err := h.svc.RuleVersions(c.Request.Context(), id); err != nil {
		response.Error(c, 200, 500, err.Error())
		return
	}
	response.Success(c, "success", nil)
}

func (h *ExceptionHandler) CreateRule(c *gin.Context) {
	data := h.svc.CreateRule(c.Request.Context())
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) UpgradeRule(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	data := h.svc.UpgradeRule(c.Request.Context(), id)
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) UpdateRule(c *gin.Context) {
	if err := h.svc.UpdateRule(c.Request.Context()); err != nil {
		response.Error(c, 200, 500, err.Error())
		return
	}
	response.Success(c, "success", nil)
}

func (h *ExceptionHandler) DeleteRule(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	if err := h.svc.DeleteRule(c.Request.Context(), id); err != nil {
		response.Error(c, 200, 500, err.Error())
		return
	}
	response.Success(c, "success", nil)
}

// ---- Order exceptions ----
func (h *ExceptionHandler) ReportOrderException(c *gin.Context) {
	data := h.svc.ReportOrderException(c.Request.Context())
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) HandleOrderException(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var body struct {
		Solution    string `json:"solution" binding:"required"`
		HandlerID   int64  `json:"handlerId" binding:"required"`
		HandlerName string `json:"handlerName" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	data := h.svc.HandleOrderException(c.Request.Context(), id, body.Solution, body.HandlerID, body.HandlerName)
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) CompensateOrderException(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	var body struct {
		CompensationType   string  `json:"compensationType" binding:"required"`
		CompensationAmount float64 `json:"compensationAmount" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	data := h.svc.CompensateOrderException(c.Request.Context(), id, body.CompensationType, body.CompensationAmount)
	response.Success(c, "success", data)
}

func (h *ExceptionHandler) OrderStatistics(c *gin.Context) {
	response.Success(c, "success", h.svc.OrderStatistics(c.Request.Context()))
}

func (h *ExceptionHandler) MyOrderExceptions(c *gin.Context) {
	response.Success(c, "success", h.svc.MyOrderExceptions(c.Request.Context(), 1, 10))
}

// ---- Audit log ----
func (h *ExceptionHandler) AuditLogList(c *gin.Context) {
	response.Success(c, "success", h.svc.ListAuditLogs(c.Request.Context()))
}

func (h *ExceptionHandler) AuditLogDetail(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	response.Success(c, "success", h.svc.GetAuditLogDetail(c.Request.Context(), id))
}

func (h *ExceptionHandler) AuditLogSensitive(c *gin.Context) {
	response.Success(c, "success", h.svc.SensitiveLogs(c.Request.Context()))
}

func (h *ExceptionHandler) AuditLogHighRisk(c *gin.Context) {
	response.Success(c, "success", h.svc.HighRiskLogs(c.Request.Context()))
}

func (h *ExceptionHandler) AuditLogStatistics(c *gin.Context) {
	response.Success(c, "success", h.svc.AuditStatistics(c.Request.Context()))
}

func (h *ExceptionHandler) AuditLogExport(c *gin.Context) {
	var ids []int64
	if err := c.ShouldBindJSON(&ids); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	data := h.svc.ExportAuditLogs(c.Request.Context(), ids, c.DefaultQuery("format", "xlsx"))
	response.Success(c, "success", data)
}
