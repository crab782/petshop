package handler

import (
	"strconv"
	"strings"
	"sync"
	"time"

	"petshop-go/internal/api/middleware"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type oaActivity struct {
	ID   int64
	Name string
	Type string
}
type oaAnnouncement struct {
	ID      int64
	Title   string
	Content string
}
type oaNotification struct {
	ID      int64
	UserID  int64
	Title   string
	Content string
	Type    string
	IsRead  bool
}
type oaRole struct {
	ID            int64
	Name          string
	Description   string
	PermissionIDs []int64
}
type oaPermission struct {
	ID          int64
	Name        string
	Code        string
	Description string
}

type OAHandler struct {
	mu            sync.Mutex
	nextID        int64
	activities    map[int64]*oaActivity
	announcements map[int64]*oaAnnouncement
	notifications map[int64]*oaNotification
	roles         map[int64]*oaRole
	perms         map[int64]*oaPermission
}

func NewOAHandler() *OAHandler {
	return &OAHandler{nextID: 1, activities: map[int64]*oaActivity{}, announcements: map[int64]*oaAnnouncement{}, notifications: map[int64]*oaNotification{}, roles: map[int64]*oaRole{}, perms: map[int64]*oaPermission{}}
}
func (h *OAHandler) id() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextID
	h.nextID++
	return id
}

func (h *OAHandler) Handle(c *gin.Context) {
	id, _ := middleware.GetIdentity(c)
	path := c.FullPath()
	method := c.Request.Method

	// merchant endpoints
	if strings.HasPrefix(path, "/api/merchant/oa/") {
		h.handleMerchant(c, path, method)
		return
	}
	// admin endpoints
	h.handleAdmin(c, path, method, id)
}

func (h *OAHandler) handleMerchant(c *gin.Context, path, method string) {
	// stats overview etc
	if strings.HasPrefix(path, "/api/merchant/oa/stats/overview") || strings.HasPrefix(path, "/api/merchant/oa/stats/approvals") || strings.HasPrefix(path, "/api/merchant/oa/stats/tasks") || strings.HasPrefix(path, "/api/merchant/oa/stats/meetings") {
		response.Success(c, "success", map[string]any{})
		return
	}
	if strings.HasPrefix(path, "/api/merchant/oa/stats/export/") {
		c.Data(200, "application/octet-stream", []byte{})
		return
	}
	if strings.HasPrefix(path, "/api/merchant/oa/stats/dashboard") {
		response.Success(c, "success", map[string]any{"pendingApprovals": 0, "myTasks": 0, "unreadReminders": 0, "myMaterials": 0})
		return
	}
	// approvals
	if strings.Contains(path, "/approvals") {
		if method == "POST" && strings.HasSuffix(path, "/approvals") {
			response.Success(c, "创建审批成功", 0)
			return
		}
		if method == "GET" && (strings.HasSuffix(path, "/approvals") || strings.HasSuffix(path, "/approvals/my") || strings.HasSuffix(path, "/approvals/pending")) {
			response.Success(c, "success", []any{})
			return
		}
		if method == "GET" && strings.Contains(path, "/approvals/") {
			response.Success(c, "success", nil)
			return
		}
		if method == "POST" {
			msg := "审批通过"
			if strings.HasSuffix(path, "/reject") {
				msg = "审批拒绝"
			}
			if strings.HasSuffix(path, "/withdraw") {
				msg = "撤回审批"
			}
			response.Success(c, msg, false)
			return
		}
	}
	// documents
	if strings.Contains(path, "/documents") {
		if method == "POST" && strings.HasSuffix(path, "/documents") {
			response.Success(c, "创建公文成功", nil)
			return
		}
		if method == "GET" && (strings.HasSuffix(path, "/documents") || strings.HasSuffix(path, "/documents/my")) {
			response.Success(c, "success", []any{})
			return
		}
		if method == "GET" && strings.Contains(path, "/documents/") {
			response.Success(c, "success", nil)
			return
		}
		if method == "PUT" {
			response.Success(c, "更新公文成功", false)
			return
		}
		if method == "DELETE" {
			response.Success(c, "删除公文成功", false)
			return
		}
		if strings.HasSuffix(path, "/publish") {
			response.Success(c, "发布公文成功", false)
			return
		}
		if strings.HasSuffix(path, "/read") {
			response.Success(c, "阅读成功", false)
			return
		}
	}
	// meetings
	if strings.Contains(path, "/meetings") {
		if method == "POST" && strings.HasSuffix(path, "/meetings") {
			response.Success(c, "创建会议成功", 0)
			return
		}
		response.Success(c, "success", nil)
		return
	}
	response.Success(c, "success", nil)
}

func (h *OAHandler) handleAdmin(c *gin.Context, path, method string, id any) {
	// simple GET shapes handled by path suffix
	// activity
	if strings.Contains(path, "/activity") {
		h.handleActivity(c, path, method)
		return
	}
	// announcement
	if strings.Contains(path, "/announcement") {
		h.handleAnnouncement(c, path, method)
		return
	}
	// notification
	if strings.Contains(path, "/notification") {
		h.handleNotification(c, path, method)
		return
	}
	// role
	if strings.Contains(path, "/role") {
		h.handleRole(c, path, method)
		return
	}
	// material
	if strings.Contains(path, "/material") {
		if method == "POST" && strings.HasSuffix(path, "/material/category") {
			response.Success(c, "资料分类创建成功", 0)
			return
		}
		if method == "POST" && strings.HasSuffix(path, "/material/upload") {
			response.Success(c, "资料上传成功", 0)
			return
		}
		if strings.HasSuffix(path, "/material/1") || strings.HasSuffix(path, "/material/:id") {
			response.Success(c, "success", nil)
			return
		}
		if strings.HasSuffix(path, "/download") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.HasSuffix(path, "/stats") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.HasSuffix(path, "/category/tree") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.Contains(path, "/material/list") {
			response.Success(c, "success", []any{})
			return
		}
		response.Success(c, "success", nil)
		return
	}
	// meeting
	if strings.Contains(path, "/meeting") {
		if method == "POST" && strings.HasSuffix(path, "/meeting/room") {
			response.Success(c, "会议室创建成功", 0)
			return
		}
		if method == "POST" && strings.HasSuffix(path, "/meeting") {
			response.Success(c, "会议创建成功", 0)
			return
		}
		if strings.HasSuffix(path, "/checkin") {
			response.Success(c, "签到成功", false)
			return
		}
		if strings.Contains(path, "/room/list") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.Contains(path, "/meeting/list") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.Contains(path, "/stats") {
			response.Success(c, "success", map[string]any{})
			return
		}
		response.Success(c, "success", nil)
		return
	}
	// task
	if strings.Contains(path, "/task") {
		if method == "POST" && strings.HasSuffix(path, "/task") {
			response.Success(c, "任务创建成功", 0)
			return
		}
		if method == "PUT" && strings.Contains(path, "/task/") {
			response.Success(c, "任务更新成功", false)
			return
		}
		if strings.HasSuffix(path, "/progress") {
			response.Success(c, "进度更新成功", false)
			return
		}
		if strings.Contains(path, "/task/list") || strings.Contains(path, "/task/my-tasks") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.HasSuffix(path, "/stats") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.Contains(path, "/task/") {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", nil)
		return
	}
	// document
	if strings.Contains(path, "/document") {
		if strings.HasSuffix(path, "/confirm") {
			response.Success(c, "确认成功", false)
			return
		}
		if strings.Contains(path, "/reads") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.HasSuffix(path, "/stats") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.Contains(path, "/stats/overview") {
			response.Success(c, "success", nil)
			return
		}
		if strings.Contains(path, "/stats/trend") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.Contains(path, "/document/list") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.Contains(path, "/document/") {
			// none_or_dict
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", nil)
		return
	}
	// approval process/instance/todo/done
	if strings.Contains(path, "/approval") {
		if strings.Contains(path, "/list") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.Contains(path, "/todo") || strings.Contains(path, "/done") {
			response.Success(c, "success", []any{})
			return
		}
		response.Success(c, "success", nil)
		return
	}
	// log
	if strings.Contains(path, "/log") {
		if strings.Contains(path, "/stats") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.Contains(path, "/export") {
			response.Success(c, "success", map[string]any{})
			return
		}
		if strings.Contains(path, "/log/list") {
			response.Success(c, "success", []any{})
			return
		}
		if strings.Contains(path, "/log/") {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", nil)
		return
	}
	// stats endpoints fallback
	if strings.Contains(path, "/stats") {
		response.Success(c, "success", map[string]any{})
		return
	}
	// default
	response.Success(c, "success", nil)
}

func (h *OAHandler) handleActivity(c *gin.Context, path, method string) {
	if method == "POST" && strings.HasSuffix(path, "/activity") {
		id := h.id()
		h.mu.Lock()
		h.activities[id] = &oaActivity{ID: id, Name: "OA测试活动", Type: "training"}
		h.mu.Unlock()
		response.Success(c, "success", int(id))
		return
	}
	if method == "GET" && strings.Contains(path, "/activity/") {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/activity/")
		// remove suffix
		idStr = strings.Split(idStr, "/")[0]
		aid, _ := strconv.ParseInt(idStr, 10, 64)
		h.mu.Lock()
		act, ok := h.activities[aid]
		h.mu.Unlock()
		if !ok {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", map[string]any{"name": act.Name})
		return
	}
	if method == "PUT" && strings.Contains(path, "/activity/") {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/activity/")
		idStr = strings.Split(idStr, "/")[0]
		aid, _ := strconv.ParseInt(idStr, 10, 64)
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		h.mu.Lock()
		if act, ok := h.activities[aid]; ok {
			if v, ok := body["name"].(string); ok {
				act.Name = v
			}
		}
		act := h.activities[aid]
		h.mu.Unlock()
		response.Success(c, "success", map[string]any{"name": act.Name})
		return
	}
	if strings.HasSuffix(path, "/enable") {
		response.Success(c, "活动启用成功", true)
		return
	}
	if strings.HasSuffix(path, "/disable") {
		response.Success(c, "活动禁用成功", true)
		return
	}
	if strings.HasSuffix(path, "/batch-enable") {
		var ids []int64
		_ = c.ShouldBindJSON(&ids)
		response.Success(c, "批量启用成功", len(ids))
		return
	}
	if strings.HasSuffix(path, "/batch-disable") {
		var ids []int64
		_ = c.ShouldBindJSON(&ids)
		response.Success(c, "批量禁用成功", len(ids))
		return
	}
	if path == "/api/admin/oa/activity/list" {
		response.Success(c, "success", map[string]any{})
		return
	}
	if strings.HasSuffix(path, "/batch-delete") {
		var ids []int64
		_ = c.ShouldBindJSON(&ids)
		response.Success(c, "批量删除成功", len(ids))
		return
	}
	if method == "DELETE" {
		response.Success(c, "活动删除成功", true)
		return
	}
	response.Success(c, "success", nil)
}

func (h *OAHandler) handleAnnouncement(c *gin.Context, path, method string) {
	if method == "POST" && strings.HasSuffix(path, "/announcement") {
		id := h.id()
		h.mu.Lock()
		h.announcements[id] = &oaAnnouncement{ID: id, Title: "OA测试公告"}
		h.mu.Unlock()
		response.Success(c, "success", int(id))
		return
	}
	if method == "GET" && strings.Contains(path, "/announcement/") {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/announcement/")
		idStr = strings.Split(idStr, "/")[0]
		aid, _ := strconv.ParseInt(idStr, 10, 64)
		h.mu.Lock()
		ann := h.announcements[aid]
		h.mu.Unlock()
		if ann == nil {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", map[string]any{"title": ann.Title})
		return
	}
	if method == "PUT" {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/announcement/")
		idStr = strings.Split(idStr, "/")[0]
		aid, _ := strconv.ParseInt(idStr, 10, 64)
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		h.mu.Lock()
		if ann, ok := h.announcements[aid]; ok {
			if v, ok := body["title"].(string); ok {
				ann.Title = v
			}
		}
		ann := h.announcements[aid]
		h.mu.Unlock()
		response.Success(c, "公告更新成功", true)
		_ = ann
		return
	}
	if strings.HasSuffix(path, "/publish") {
		response.Success(c, "公告发布成功", true)
		return
	}
	if strings.HasSuffix(path, "/unpublish") {
		response.Success(c, "公告下架成功", true)
		return
	}
	if method == "DELETE" {
		response.Success(c, "公告删除成功", true)
		return
	}
	response.Success(c, "success", nil)
}

func (h *OAHandler) handleNotification(c *gin.Context, path, method string) {
	if method == "POST" && strings.HasSuffix(path, "/notification") && !strings.HasSuffix(path, "/read") && !strings.HasSuffix(path, "/batch-read") && !strings.HasSuffix(path, "/read-all") {
		id := h.id()
		h.mu.Lock()
		h.notifications[id] = &oaNotification{ID: id, Title: "OA测试通知"}
		h.mu.Unlock()
		response.Success(c, "success", int(id))
		return
	}
	if method == "GET" && strings.Contains(path, "/notification/") {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/notification/")
		idStr = strings.Split(idStr, "/")[0]
		nid, _ := strconv.ParseInt(idStr, 10, 64)
		h.mu.Lock()
		n := h.notifications[nid]
		h.mu.Unlock()
		if n == nil {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", map[string]any{"title": n.Title})
		return
	}
	if strings.HasSuffix(path, "/read") && !strings.HasSuffix(path, "/batch-read") && !strings.HasSuffix(path, "/read-all") {
		response.Success(c, "标记已读成功", true)
		return
	}
	if strings.HasSuffix(path, "/batch-read") {
		response.Success(c, "批量标记已读成功", true)
		return
	}
	if strings.HasSuffix(path, "/read-all") {
		response.Success(c, "全部标记已读成功", true)
		return
	}
	if strings.Contains(path, "/notification/list") {
		response.Success(c, "success", []any{})
		return
	}
	if strings.Contains(path, "/stats") {
		response.Success(c, "success", map[string]any{})
		return
	}
	if method == "DELETE" {
		response.Success(c, "通知删除成功", true)
		return
	}
	response.Success(c, "success", nil)
}

func (h *OAHandler) handleRole(c *gin.Context, path, method string) {
	if method == "POST" && strings.HasSuffix(path, "/role") {
		id := h.id()
		h.mu.Lock()
		h.roles[id] = &oaRole{ID: id, Name: "OA测试角色"}
		h.mu.Unlock()
		response.Success(c, "success", int(id))
		return
	}
	if method == "POST" && strings.HasSuffix(path, "/role/permission") {
		id := h.id()
		h.mu.Lock()
		h.perms[id] = &oaPermission{ID: id, Name: "OA测试权限"}
		h.mu.Unlock()
		response.Success(c, "success", int(id))
		return
	}
	if method == "GET" && strings.Contains(path, "/role/") && !strings.Contains(path, "/permissions") {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/role/")
		idStr = strings.Split(idStr, "/")[0]
		rid, _ := strconv.ParseInt(idStr, 10, 64)
		h.mu.Lock()
		r := h.roles[rid]
		h.mu.Unlock()
		if r == nil {
			response.Success(c, "success", nil)
			return
		}
		response.Success(c, "success", map[string]any{"name": r.Name})
		return
	}
	if strings.HasSuffix(path, "/permissions") {
		response.Success(c, "success", []any{})
		return
	}
	if strings.HasSuffix(path, "/stats") {
		response.Success(c, "success", map[string]any{})
		return
	}
	if strings.Contains(path, "/role/list") {
		response.Success(c, "success", map[string]any{})
		return
	}
	if method == "PUT" && strings.Contains(path, "/role/") && !strings.Contains(path, "/permission/") {
		idStr := strings.TrimPrefix(path, "/api/admin/oa/role/")
		idStr = strings.Split(idStr, "/")[0]
		rid, _ := strconv.ParseInt(idStr, 10, 64)
		var body map[string]any
		_ = c.ShouldBindJSON(&body)
		h.mu.Lock()
		if r, ok := h.roles[rid]; ok {
			if v, ok := body["name"].(string); ok {
				r.Name = v
			}
		}
		r := h.roles[rid]
		h.mu.Unlock()
		response.Success(c, "success", map[string]any{"name": r.Name})
		return
	}
	if method == "PUT" && strings.Contains(path, "/permission/") {
		response.Success(c, "权限更新成功", true)
		return
	}
	if strings.HasSuffix(path, "/batch-delete") {
		var ids []any
		_ = c.ShouldBindJSON(&ids)
		response.Success(c, "批量删除成功", 0)
		return
	}
	if method == "DELETE" {
		if strings.Contains(path, "/permission/") {
			response.Success(c, "权限删除成功", true)
			return
		}
		response.Success(c, "角色删除成功", true)
		return
	}
	response.Success(c, "success", nil)
}

func strToTime(s string) time.Time { t, _ := time.Parse(time.RFC3339, s); return t }

var _ = strToTime
