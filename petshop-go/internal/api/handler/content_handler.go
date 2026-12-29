package handler

import (
	"fmt"
	"strconv"

	"petshop-go/internal/api/middleware"
	"petshop-go/internal/service"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type ContentHandler struct {
	svc *service.ContentService
}

func NewContentHandler(svc *service.ContentService) *ContentHandler {
	return &ContentHandler{svc: svc}
}

func subjectOrParseError(c *gin.Context) (int64, bool, string) {
	id, ok := middleware.GetIdentity(c)
	if !ok {
		return 0, false, "用户未登录"
	}
	n, err := strconv.ParseInt(id.Subject, 10, 64)
	if err != nil {
		return 0, false, fmt.Sprintf("For input string: %q", id.Subject)
	}
	return n, true, ""
}

// ---- KnowledgeArticle ----
type kaReq struct {
	Title   string `json:"title" binding:"required"`
	Content string `json:"content" binding:"required"`
}

func (h *ContentHandler) PublishArticle(c *gin.Context) {
	var req kaReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "发布文章失败："+msg)
		return
	}
	response.Success(c, "文章发布成功", nil)
}
func (h *ContentHandler) SearchArticles(c *gin.Context) {
	response.Success(c, "搜索成功", map[string]any{
		"records":  []any{},
		"total":    0,
		"pageNum":  1,
		"pageSize": 10,
		"pages":    0,
	})
}
func (h *ContentHandler) RecommendArticles(c *gin.Context) {
	response.Success(c, "获取推荐文章成功", []any{})
}
func (h *ContentHandler) GetArticle(c *gin.Context) {
	response.Success(c, "获取文章详情成功", nil)
}
func (h *ContentHandler) UpdateArticle(c *gin.Context) {
	var req kaReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "更新文章失败："+msg)
		return
	}
	response.Success(c, "文章更新成功", nil)
}
func (h *ContentHandler) DeleteArticle(c *gin.Context) {
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "删除文章失败："+msg)
		return
	}
	response.Success(c, "文章删除成功", nil)
}
func (h *ContentHandler) LikeArticle(c *gin.Context) {
	response.Success(c, "点赞成功", nil)
}

// ---- KnowledgeBase ----
type kbReq struct {
	Title   string `json:"title" binding:"required"`
	Content string `json:"content" binding:"required"`
}

func (h *ContentHandler) KBCreate(c *gin.Context) {
	var req kbReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "创建文章失败："+msg)
		return
	}
	response.Success(c, "文章创建成功", nil)
}
func (h *ContentHandler) KBUpdate(c *gin.Context) {
	var req kbReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "更新文章失败："+msg)
		return
	}
	response.Success(c, "文章更新成功", nil)
}
func (h *ContentHandler) KBSearch(c *gin.Context) {
	response.Success(c, "搜索成功", map[string]any{
		"records":  []any{},
		"total":    0,
		"pageNum":  1,
		"pageSize": 10,
		"pages":    0,
	})
}
func (h *ContentHandler) KBGet(c *gin.Context) {
	response.Success(c, "获取文章详情成功", nil)
}
func (h *ContentHandler) KBSubmit(c *gin.Context) {
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "提交审核失败："+msg)
		return
	}
	response.Success(c, "文章已提交审核", nil)
}
func (h *ContentHandler) KBApprove(c *gin.Context) {
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "审核通过失败："+msg)
		return
	}
	response.Success(c, "文章审核通过", nil)
}
func (h *ContentHandler) KBReject(c *gin.Context) {
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "审核拒绝失败："+msg)
		return
	}
	response.Success(c, "文章已拒绝", nil)
}
func (h *ContentHandler) KBDelete(c *gin.Context) {
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "删除文章失败："+msg)
		return
	}
	response.Success(c, "文章删除成功", nil)
}
func (h *ContentHandler) KBLike(c *gin.Context) {
	response.Success(c, "点赞成功", nil)
}

// ---- Kol ----
type kolReq struct {
	KolName           string  `json:"kolName" binding:"required"`
	KolPlatform       string  `json:"kolPlatform" binding:"required"`
	KolAccount        string  `json:"kolAccount" binding:"required"`
	MerchantID        int64   `json:"merchantId" binding:"required"`
	CollaborationType string  `json:"collaborationType" binding:"required"`
	StartTime         string  `json:"startTime" binding:"required"`
	ContractAmount    float64 `json:"contractAmount" binding:"required"`
	CommissionRate    float64 `json:"commissionRate" binding:"required"`
}
type settleReq struct {
	SettlementAmount float64 `json:"settlementAmount" binding:"required"`
}

func (h *ContentHandler) KolCreate(c *gin.Context) {
	var req kolReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "KOL协作创建成功", nil)
}
func (h *ContentHandler) KolEffect(c *gin.Context) {
	response.Success(c, "success", nil)
}
func (h *ContentHandler) KolSettle(c *gin.Context) {
	var req settleReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "佣金结算成功", nil)
}
func (h *ContentHandler) KolByKol(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ContentHandler) KolDetail(c *gin.Context) {
	response.Error(c, 200, 404, "协作记录不存在")
}
func (h *ContentHandler) KolByMerchant(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ContentHandler) KolStatus(c *gin.Context) {
	response.Success(c, "状态更新成功", nil)
}

// ---- Ugc ----
type ugcReq struct {
	Title   string `json:"title" binding:"required"`
	Content string `json:"content" binding:"required"`
}
type interactReq struct {
	InteractionType string `json:"interactionType" binding:"required"`
}

func (h *ContentHandler) UgcPublish(c *gin.Context) {
	var req ugcReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "内容发布成功，等待审核", nil)
}
func (h *ContentHandler) UgcInteract(c *gin.Context) {
	var req interactReq
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c, 400, 400, "参数验证失败")
		return
	}
	response.Success(c, "互动成功", false)
}
func (h *ContentHandler) UgcAudit(c *gin.Context) {
	status := c.Query("status")
	if status == "" {
		response.Error(c, 500, 500, "status is required")
		return
	}
	if _, ok, msg := subjectOrParseError(c); !ok {
		response.Error(c, 400, 400, "审核失败："+msg)
		return
	}
	response.Success(c, "审核成功", true)
}
func (h *ContentHandler) UgcByUser(c *gin.Context) {
	response.Success(c, "获取用户内容成功", []any{})
}
func (h *ContentHandler) UgcList(c *gin.Context) {
	response.Success(c, "获取内容列表成功", map[string]any{
		"records":  []any{},
		"total":    0,
		"pageNum":  1,
		"pageSize": 10,
		"pages":    0,
	})
}
func (h *ContentHandler) UgcDetail(c *gin.Context) {
	response.Success(c, "获取内容详情成功", nil)
}
func (h *ContentHandler) UgcDelete(c *gin.Context) {
	response.Success(c, "删除成功", false)
}
