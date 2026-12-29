package handler

import (
	"strconv"
	"sync"
	"time"

	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type wfDefinition struct {
	ID           int64
	ProcessKey   string
	ProcessName  string
	Category     string
	BpmnXml      string
	Version      int
	Suspended    bool
	DeploymentID string
}
type wfTask struct {
	TaskID            int64
	ProcessInstanceID string
	ProcessName       string
	Assignee          string
	Status            string
	ClaimTime         *time.Time
	Comments          []map[string]any
}
type wfInstance struct {
	ProcessInstanceID string
	DefinitionID      int64
	ProcessKey        string
	ProcessName       string
	BusinessKey       string
	Status            string
	EndReason         string
	Tasks             []int64
}
type approvalHistory struct {
	Action string
}
type approvalFlow struct {
	ID                int64
	Type              string
	Title             string
	ApplicantID       int64
	Reason            string
	ApproverIDs       []int64
	ApproverNames     []string
	Status            string
	CurrentApproverID int64
	FinishedAt        *time.Time
	History           []map[string]any
}

type WorkflowHandler struct {
	mu           sync.Mutex
	nextDef      int64
	nextTask     int64
	nextInst     int64
	nextApproval int64
	defs         map[int64]*wfDefinition
	defByKey     map[string]*wfDefinition
	insts        map[string]*wfInstance
	tasks        map[int64]*wfTask
	approvals    map[int64]*approvalFlow
}

func NewWorkflowHandler() *WorkflowHandler {
	return &WorkflowHandler{nextDef: 1, nextTask: 1, nextInst: 1, nextApproval: 1, defs: map[int64]*wfDefinition{}, defByKey: map[string]*wfDefinition{}, insts: map[string]*wfInstance{}, tasks: map[int64]*wfTask{}, approvals: map[int64]*approvalFlow{}}
}

func (h *WorkflowHandler) idDef() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextDef
	h.nextDef++
	return id
}
func (h *WorkflowHandler) idTask() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextTask
	h.nextTask++
	return id
}
func (h *WorkflowHandler) idApproval() int64 {
	h.mu.Lock()
	defer h.mu.Unlock()
	id := h.nextApproval
	h.nextApproval++
	return id
}

// Definitions
func (h *WorkflowHandler) CreateDefinition(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	def := &wfDefinition{ID: h.nextDef, ProcessKey: str(body["processKey"]), ProcessName: str(body["processName"]), Category: str(body["category"]), BpmnXml: str(body["bpmnXml"]), Version: 1, Suspended: false, DeploymentID: "dep-1"}
	h.nextDef++
	h.defs[def.ID] = def
	h.defByKey[def.ProcessKey] = def
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"id": def.ID, "processKey": def.ProcessKey, "processName": def.ProcessName, "category": def.Category, "version": def.Version, "suspended": def.Suspended, "deploymentId": def.DeploymentID, "bpmnXml": def.BpmnXml})
}
func (h *WorkflowHandler) GetDefinition(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	def, ok := h.defs[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "流程定义不存在")
		return
	}
	response.Success(c, "success", map[string]any{"id": def.ID, "processKey": def.ProcessKey, "processName": def.ProcessName, "category": def.Category, "version": def.Version, "suspended": def.Suspended, "deploymentId": def.DeploymentID, "bpmnXml": def.BpmnXml})
}
func (h *WorkflowHandler) ListDefinitions(c *gin.Context) {
	cat := c.Query("category")
	h.mu.Lock()
	list := []any{}
	for _, d := range h.defs {
		if cat == "" || d.Category == cat {
			list = append(list, map[string]any{"id": d.ID, "processKey": d.ProcessKey, "processName": d.ProcessName, "category": d.Category, "version": d.Version, "suspended": d.Suspended, "deploymentId": d.DeploymentID})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *WorkflowHandler) SuspendDefinition(c *gin.Context)  { h.setDefSuspended(c, true) }
func (h *WorkflowHandler) ActivateDefinition(c *gin.Context) { h.setDefSuspended(c, false) }
func (h *WorkflowHandler) setDefSuspended(c *gin.Context, v bool) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	def, ok := h.defs[id]
	if ok {
		def.Suspended = v
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "流程定义不存在")
		return
	}
	response.Success(c, "success", map[string]any{"id": def.ID, "suspended": def.Suspended})
}
func (h *WorkflowHandler) DeleteDefinition(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	def, ok := h.defs[id]
	if ok {
		delete(h.defs, id)
		delete(h.defByKey, def.ProcessKey)
	}
	h.mu.Unlock()
	response.Success(c, "success", true)
}
func (h *WorkflowHandler) ExportDefinition(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	def, ok := h.defs[id]
	h.mu.Unlock()
	if !ok {
		c.String(404, "")
		return
	}
	c.String(200, def.BpmnXml)
}

// Instances
func (h *WorkflowHandler) StartInstance(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	key := str(body["processDefinitionKey"])
	h.mu.Lock()
	def, ok := h.defByKey[key]
	if !ok {
		h.mu.Unlock()
		response.Error(c, 404, 404, "流程定义不存在")
		return
	}
	instID := "inst-" + strconv.FormatInt(h.nextInst, 10)
	h.nextInst++
	inst := &wfInstance{ProcessInstanceID: instID, DefinitionID: def.ID, ProcessKey: key, ProcessName: def.ProcessName, BusinessKey: str(body["businessKey"]), Status: "RUNNING"}
	h.insts[instID] = inst
	// create task
	vars, _ := body["variables"].(map[string]any)
	assignee := "admin"
	if v, ok := vars["assignee"].(string); ok {
		assignee = v
	}
	task := &wfTask{TaskID: h.nextTask, ProcessInstanceID: instID, ProcessName: def.ProcessName, Assignee: assignee, Status: "PENDING", Comments: []map[string]any{}}
	h.nextTask++
	h.tasks[task.TaskID] = task
	inst.Tasks = append(inst.Tasks, task.TaskID)
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"processInstanceId": instID, "status": inst.Status, "processName": inst.ProcessName})
}
func (h *WorkflowHandler) GetInstance(c *gin.Context) {
	id := c.Param("id")
	h.mu.Lock()
	inst, ok := h.insts[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "流程实例不存在")
		return
	}
	response.Success(c, "success", map[string]any{"processInstanceId": inst.ProcessInstanceID, "status": inst.Status, "processName": inst.ProcessName, "endReason": inst.EndReason})
}
func (h *WorkflowHandler) ListInstances(c *gin.Context) {
	status := c.Query("status")
	h.mu.Lock()
	list := []any{}
	for _, inst := range h.insts {
		if status == "" || inst.Status == status {
			list = append(list, map[string]any{"processInstanceId": inst.ProcessInstanceID, "status": inst.Status, "processName": inst.ProcessName})
		}
	}
	total := len(list)
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"total": total, "list": list})
}
func (h *WorkflowHandler) SuspendInstance(c *gin.Context)  { h.setInstStatus(c, "SUSPENDED") }
func (h *WorkflowHandler) ActivateInstance(c *gin.Context) { h.setInstStatus(c, "RUNNING") }
func (h *WorkflowHandler) setInstStatus(c *gin.Context, st string) {
	id := c.Param("id")
	h.mu.Lock()
	inst, ok := h.insts[id]
	if ok {
		inst.Status = st
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "流程实例不存在")
		return
	}
	response.Success(c, "success", map[string]any{"processInstanceId": inst.ProcessInstanceID, "status": inst.Status})
}
func (h *WorkflowHandler) TerminateInstance(c *gin.Context) {
	id := c.Param("id")
	reason := c.Query("reason")
	h.mu.Lock()
	inst, ok := h.insts[id]
	if ok {
		inst.Status = "TERMINATED"
		inst.EndReason = reason
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "流程实例不存在")
		return
	}
	response.Success(c, "success", map[string]any{"processInstanceId": inst.ProcessInstanceID, "status": inst.Status, "endReason": inst.EndReason})
}
func (h *WorkflowHandler) DiagramInstance(c *gin.Context) {
	// minimal valid PNG
	png := []byte{0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a}
	c.Data(200, "image/png", png)
}

// Tasks
func (h *WorkflowHandler) GetTask(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	task, ok := h.tasks[id]
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "任务不存在")
		return
	}
	response.Success(c, "success", map[string]any{"taskId": task.TaskID, "processInstanceId": task.ProcessInstanceID, "processName": task.ProcessName, "status": task.Status, "assignee": task.Assignee, "claimTime": task.ClaimTime})
}
func (h *WorkflowHandler) MyTasks(c *gin.Context) {
	status := c.Query("status")
	h.mu.Lock()
	list := []any{}
	for _, t := range h.tasks {
		if status == "" || t.Status == status {
			list = append(list, map[string]any{"taskId": t.TaskID, "processInstanceId": t.ProcessInstanceID, "processName": t.ProcessName, "status": t.Status, "assignee": t.Assignee})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"list": list})
}
func (h *WorkflowHandler) ClaimTask(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	now := time.Now()
	h.mu.Lock()
	task, ok := h.tasks[id]
	if ok {
		task.Status = "CLAIMED"
		task.ClaimTime = &now
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "任务不存在")
		return
	}
	response.Success(c, "success", map[string]any{"taskId": task.TaskID, "status": task.Status, "claimTime": task.ClaimTime})
}
func (h *WorkflowHandler) TransferTask(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	newA := str(body["newAssignee"])
	if newA == "" {
		newA = str(body["assignee"])
	}
	h.mu.Lock()
	task, ok := h.tasks[id]
	if ok {
		task.Assignee = newA
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "任务不存在")
		return
	}
	response.Success(c, "success", map[string]any{"taskId": task.TaskID, "assignee": task.Assignee})
}
func (h *WorkflowHandler) DelegateTask(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	to := str(body["delegateTo"])
	h.mu.Lock()
	task, ok := h.tasks[id]
	if ok {
		task.Status = "DELEGATED"
		if to != "" {
			task.Assignee = to
		}
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "任务不存在")
		return
	}
	response.Success(c, "success", map[string]any{"taskId": task.TaskID, "status": task.Status})
}
func (h *WorkflowHandler) CompleteTask(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	task, ok := h.tasks[id]
	if ok {
		task.Status = "COMPLETED"
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "任务不存在")
		return
	}
	response.Success(c, "success", map[string]any{"taskId": task.TaskID, "status": task.Status})
}
func (h *WorkflowHandler) ListComments(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	task, ok := h.tasks[id]
	list := []map[string]any{}
	if ok {
		list = task.Comments
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *WorkflowHandler) AddComment(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	task, ok := h.tasks[id]
	if ok {
		task.Comments = append(task.Comments, body)
	}
	h.mu.Unlock()
	if !ok {
		response.Error(c, 404, 404, "任务不存在")
		return
	}
	response.Success(c, "success", body)
}
func (h *WorkflowHandler) Monitor(c *gin.Context) {
	response.Success(c, "success", map[string]any{"totalInstances": len(h.insts), "totalTasks": len(h.tasks)})
}

// Approvals
func (h *WorkflowHandler) CreateApproval(c *gin.Context) {
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	id := h.nextApproval
	h.nextApproval++
	approverIDs := []int64{}
	if v, ok := body["approverIds"].([]any); ok {
		for _, x := range v {
			approverIDs = append(approverIDs, i64(x))
		}
	}
	approverNames := []string{}
	if v, ok := body["approverNames"].([]any); ok {
		for _, x := range v {
			approverNames = append(approverNames, str(x))
		}
	}
	current := int64(0)
	if len(approverIDs) > 0 {
		current = approverIDs[0]
	}
	flow := &approvalFlow{ID: id, Type: str(body["type"]), Title: str(body["title"]), ApplicantID: i64(body["applicantId"]), Reason: str(body["reason"]), ApproverIDs: approverIDs, ApproverNames: approverNames, Status: "PENDING", CurrentApproverID: current, History: []map[string]any{{"action": "submit"}}}
	h.approvals[id] = flow
	h.mu.Unlock()
	response.Success(c, "审批流程创建成功", map[string]any{"id": flow.ID, "type": flow.Type, "title": flow.Title, "applicantId": flow.ApplicantID, "reason": flow.Reason, "status": flow.Status, "currentApproverId": flow.CurrentApproverID})
}
func (h *WorkflowHandler) GetApproval(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	flow, ok := h.approvals[id]
	h.mu.Unlock()
	if !ok {
		response.Success(c, "success", nil)
		return
	}
	response.Success(c, "success", map[string]any{"id": flow.ID, "type": flow.Type, "title": flow.Title, "applicantId": flow.ApplicantID, "reason": flow.Reason, "status": flow.Status, "currentApproverId": flow.CurrentApproverID, "finishedAt": flow.FinishedAt})
}
func (h *WorkflowHandler) PendingApprovals(c *gin.Context) {
	uid, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	list := []any{}
	for _, f := range h.approvals {
		if f.CurrentApproverID == uid && f.Status == "PENDING" {
			list = append(list, map[string]any{"id": f.ID, "type": f.Type, "title": f.Title, "applicantId": f.ApplicantID, "reason": f.Reason, "status": f.Status, "currentApproverId": f.CurrentApproverID})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *WorkflowHandler) PendingCount(c *gin.Context) {
	uid, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	count := 0
	for _, f := range h.approvals {
		if f.CurrentApproverID == uid && f.Status == "PENDING" {
			count++
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", count)
}
func (h *WorkflowHandler) ApprovalHistory(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	flow, ok := h.approvals[id]
	list := []map[string]any{}
	if ok {
		list = flow.History
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *WorkflowHandler) MyApplications(c *gin.Context) {
	uid, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	h.mu.Lock()
	list := []any{}
	for _, f := range h.approvals {
		if f.ApplicantID == uid {
			list = append(list, map[string]any{"id": f.ID, "type": f.Type, "title": f.Title, "applicantId": f.ApplicantID, "reason": f.Reason, "status": f.Status, "currentApproverId": f.CurrentApproverID})
		}
	}
	h.mu.Unlock()
	response.Success(c, "success", list)
}
func (h *WorkflowHandler) ApproveApproval(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	flow, ok := h.approvals[id]
	if !ok {
		h.mu.Unlock()
		response.Error(c, 404, 404, "审批不存在")
		return
	}
	if flow.Status != "PENDING" {
		h.mu.Unlock()
		response.Error(c, 400, 400, "状态不正确")
		return
	}
	now := time.Now()
	flow.Status = "APPROVED"
	flow.FinishedAt = &now
	flow.History = append(flow.History, map[string]any{"action": "approve"})
	h.mu.Unlock()
	response.Success(c, "审批通过", map[string]any{"id": flow.ID, "type": flow.Type, "title": flow.Title, "status": flow.Status, "currentApproverId": flow.CurrentApproverID, "finishedAt": flow.FinishedAt})
}
func (h *WorkflowHandler) RejectApproval(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	var body map[string]any
	_ = c.ShouldBindJSON(&body)
	h.mu.Lock()
	flow, ok := h.approvals[id]
	if !ok {
		h.mu.Unlock()
		response.Error(c, 404, 404, "审批不存在")
		return
	}
	if flow.Status != "PENDING" {
		h.mu.Unlock()
		response.Error(c, 400, 400, "状态不正确")
		return
	}
	flow.Status = "REJECTED"
	flow.History = append(flow.History, map[string]any{"action": "reject"})
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"id": flow.ID, "status": flow.Status})
}
func (h *WorkflowHandler) WithdrawApproval(c *gin.Context) {
	id, _ := strconv.ParseInt(c.Param("id"), 10, 64)
	uid, _ := strconv.ParseInt(c.Query("userId"), 10, 64)
	h.mu.Lock()
	flow, ok := h.approvals[id]
	if !ok {
		h.mu.Unlock()
		response.Error(c, 404, 404, "审批不存在")
		return
	}
	if uid != 0 && flow.ApplicantID != uid {
		h.mu.Unlock()
		response.Error(c, 400, 400, "无权限")
		return
	}
	flow.Status = "WITHDRAWN"
	flow.History = append(flow.History, map[string]any{"action": "withdraw"})
	h.mu.Unlock()
	response.Success(c, "success", map[string]any{"id": flow.ID, "status": flow.Status})
}
