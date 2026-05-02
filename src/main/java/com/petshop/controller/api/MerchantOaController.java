package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.OaDocumentRequest;
import com.petshop.dto.OaMaterialDTO;
import com.petshop.dto.OaMeetingDTO;
import com.petshop.dto.OaMeetingRequest;
import com.petshop.dto.OaTaskDTO;
import com.petshop.dto.OaTaskRequest;
import com.petshop.dto.oa.*;
import com.petshop.service.OaApprovalService;
import com.petshop.service.OaDocumentService;
import com.petshop.service.OaMeetingService;
import com.petshop.service.OaMaterialService;
import com.petshop.entity.OaReminder;
import com.petshop.service.OaReminderService;
import com.petshop.service.OaTaskService;
import com.petshop.util.OaReminderTestUtil;
import com.petshop.service.OaStatsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家 OA 管理", description = "商家 OA 系统相关接口")
@RestController
@RequestMapping("/api/merchant/oa")
public class MerchantOaController {

    private final OaApprovalService approvalService;
    private final OaDocumentService documentService;
    private final OaMeetingService meetingService;
    private final OaTaskService taskService;
    private final OaMaterialService materialService;
    private final OaReminderService reminderService;
    private final OaStatsService statsService;
    private final OaReminderTestUtil reminderTestUtil;

    public MerchantOaController(OaApprovalService approvalService,
                                 OaDocumentService documentService,
                                 OaMeetingService meetingService,
                                 OaTaskService taskService,
                                 OaMaterialService materialService,
                                 OaReminderService reminderService,
                                 OaStatsService statsService,
                                 OaReminderTestUtil reminderTestUtil) {
        this.approvalService = approvalService;
        this.documentService = documentService;
        this.meetingService = meetingService;
        this.taskService = taskService;
        this.materialService = materialService;
        this.reminderService = reminderService;
        this.statsService = statsService;
        this.reminderTestUtil = reminderTestUtil;
    }

    private Integer getCurrentMerchantId() {
        return 1;
    }

    private Integer getCurrentUserId() {
        return 1;
    }

    @Operation(summary = "获取 OA 首页统计概览")
    @GetMapping("/stats/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();
        
        Map<String, Object> stats = statsService.getDashboardOverview(merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取审批统计")
    @GetMapping("/stats/approvals")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getApprovalStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        Map<String, Object> stats = statsService.getApprovalStats(merchantId, start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取任务统计")
    @GetMapping("/stats/tasks")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTaskStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        Map<String, Object> stats = statsService.getTaskStats(merchantId, start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取会议统计")
    @GetMapping("/stats/meetings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMeetingStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        Map<String, Object> stats = statsService.getMeetingStats(merchantId, start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "导出审批报表")
    @GetMapping(value = "/stats/export/approvals", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public ResponseEntity<byte[]> exportApprovalReport(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "excel") String type) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        byte[] data = statsService.exportApprovalReport(merchantId, start, end, type);
        
        String filename = "审批报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);
        
        return ResponseEntity.ok().headers(headers).body(data);
    }

    @Operation(summary = "导出任务报表")
    @GetMapping(value = "/stats/export/tasks", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public ResponseEntity<byte[]> exportTaskReport(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "excel") String type) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        byte[] data = statsService.exportTaskReport(merchantId, start, end, type);
        
        String filename = "任务报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);
        
        return ResponseEntity.ok().headers(headers).body(data);
    }

    @Operation(summary = "导出会议报表")
    @GetMapping(value = "/stats/export/meetings", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public ResponseEntity<byte[]> exportMeetingReport(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "excel") String type) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        byte[] data = statsService.exportMeetingReport(merchantId, start, end, type);
        
        String filename = "会议报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);
        
        return ResponseEntity.ok().headers(headers).body(data);
    }

    @Operation(summary = "导出综合报表")
    @GetMapping(value = "/stats/export/comprehensive", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public ResponseEntity<byte[]> exportComprehensiveReport(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "excel") String type) {
        Integer merchantId = getCurrentMerchantId();
        
        LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().minusMonths(1);
        LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
        
        byte[] data = statsService.exportComprehensiveReport(merchantId, start, end, type);
        
        String filename = "综合报表_" + start + "_" + end + "." + (type.equals("csv") ? "csv" : "xlsx");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", filename);
        
        return ResponseEntity.ok().headers(headers).body(data);
    }

    @Operation(summary = "获取仪表盘统计数据")
    @GetMapping("/stats/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("pendingApprovals", approvalService.getPendingCount(merchantId.intValue(), userId.intValue()));
        stats.put("myTasks", taskService.getTaskStats(merchantId, userId));
        stats.put("unreadReminders", reminderService.getUnreadCount(userId));
        stats.put("myMaterials", materialService.getMaterialCount(merchantId, userId));
        
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "创建审批")
    @PostMapping("/approvals")
    public ResponseEntity<ApiResponse<Integer>> createApproval(
            @RequestBody @Parameter(description = "审批创建请求") CreateApprovalRequest request) {
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();
        
        Integer approvalId = approvalService.createApproval(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建审批成功", approvalId));
    }

    @Operation(summary = "获取审批列表")
    @GetMapping("/approvals")
    public ResponseEntity<ApiResponse<List<ApprovalDTO>>> getApprovals(
            @RequestParam(required = false) String status) {
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();
        
        List<ApprovalDTO> approvals = approvalService.getMyApprovals(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(approvals));
    }

    @Operation(summary = "获取审批详情")
    @GetMapping("/approvals/{id}")
    public ResponseEntity<ApiResponse<ApprovalDTO>> getApprovalDetail(
            @PathVariable @Parameter(description = "审批 ID") Integer id) {
        Integer userId = getCurrentUserId();
        
        ApprovalDTO approval = approvalService.getApprovalDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(approval));
    }

    @Operation(summary = "审批通过")
    @PostMapping("/approvals/{id}/approve")
    public ResponseEntity<ApiResponse<Boolean>> approve(
            @PathVariable @Parameter(description = "审批 ID") Integer id,
            @RequestBody @Parameter(description = "审批请求") Map<String, String> body) {
        Integer userId = getCurrentUserId();
        String comment = body.get("comment");
        
        boolean result = approvalService.approve(id, userId, comment);
        return ResponseEntity.ok(ApiResponse.success("审批通过", result));
    }

    @Operation(summary = "审批拒绝")
    @PostMapping("/approvals/{id}/reject")
    public ResponseEntity<ApiResponse<Boolean>> reject(
            @PathVariable @Parameter(description = "审批 ID") Integer id,
            @RequestBody @Parameter(description = "审批请求") Map<String, String> body) {
        Integer userId = getCurrentUserId();
        String reason = body.get("reason");
        
        boolean result = approvalService.reject(id, userId, reason);
        return ResponseEntity.ok(ApiResponse.success("审批拒绝", result));
    }

    @Operation(summary = "撤回审批")
    @PostMapping("/approvals/{id}/withdraw")
    public ResponseEntity<ApiResponse<Boolean>> withdraw(
            @PathVariable @Parameter(description = "审批 ID") Integer id) {
        Integer userId = getCurrentUserId();
        
        boolean result = approvalService.withdraw(id, userId);
        return ResponseEntity.ok(ApiResponse.success("撤回审批", result));
    }

    @Operation(summary = "我的审批")
    @GetMapping("/approvals/my")
    public ResponseEntity<ApiResponse<List<ApprovalDTO>>> getMyApprovals(
            @RequestParam(required = false) String status) {
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();
        
        List<ApprovalDTO> approvals = approvalService.getMyApprovals(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(approvals));
    }

    @Operation(summary = "待我审批")
    @GetMapping("/approvals/pending")
    public ResponseEntity<ApiResponse<List<ApprovalDTO>>> getPendingApprovals() {
        Integer merchantId = getCurrentMerchantId();
        Integer userId = getCurrentUserId();
        
        List<ApprovalDTO> approvals = approvalService.getPendingApprovals(merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success(approvals));
    }

    @Operation(summary = "创建公文")
    @PostMapping("/documents")
    public ResponseEntity<ApiResponse<Long>> createDocument(
            @RequestBody @Parameter(description = "公文创建请求") OaDocumentRequest request) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        Long documentId = documentService.createDocument(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建公文成功", documentId));
    }

    @Operation(summary = "获取公文列表")
    @GetMapping("/documents")
    public ResponseEntity<ApiResponse<List<OaDocumentDTO>>> getDocuments(
            @RequestParam(required = false) String status) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaDocumentDTO> documents = documentService.getMyDocuments(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(documents));
    }

    @Operation(summary = "获取公文详情")
    @GetMapping("/documents/{id}")
    public ResponseEntity<ApiResponse<OaDocumentDTO>> getDocumentDetail(
            @PathVariable @Parameter(description = "公文 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        OaDocumentDTO document = documentService.getDocumentDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(document));
    }

    @Operation(summary = "更新公文")
    @PutMapping("/documents/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateDocument(
            @PathVariable @Parameter(description = "公文 ID") Long id,
            @RequestBody @Parameter(description = "公文更新请求") OaDocumentRequest request) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = documentService.updateDocument(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新公文成功", result));
    }

    @Operation(summary = "删除公文")
    @DeleteMapping("/documents/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteDocument(
            @PathVariable @Parameter(description = "公文 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = documentService.deleteDocument(id, userId);
        return ResponseEntity.ok(ApiResponse.success("删除公文成功", result));
    }

    @Operation(summary = "发布公文")
    @PostMapping("/documents/{id}/publish")
    public ResponseEntity<ApiResponse<Boolean>> publishDocument(
            @PathVariable @Parameter(description = "公文 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = documentService.publishDocument(id, userId);
        return ResponseEntity.ok(ApiResponse.success("发布公文成功", result));
    }

    @Operation(summary = "阅读公文")
    @PostMapping("/documents/{id}/read")
    public ResponseEntity<ApiResponse<Boolean>> readDocument(
            @PathVariable @Parameter(description = "公文 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = documentService.readDocument(id, userId);
        return ResponseEntity.ok(ApiResponse.success("阅读成功", result));
    }

    @Operation(summary = "我的公文")
    @GetMapping("/documents/my")
    public ResponseEntity<ApiResponse<List<OaDocumentDTO>>> getMyDocuments(
            @RequestParam(required = false) String status) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaDocumentDTO> documents = documentService.getMyDocuments(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(documents));
    }

    @Operation(summary = "创建会议")
    @PostMapping("/meetings")
    public ResponseEntity<ApiResponse<Long>> createMeeting(
            @RequestBody @Parameter(description = "会议创建请求") OaMeetingRequest request) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        Long meetingId = meetingService.createMeeting(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建会议成功", meetingId));
    }

    @Operation(summary = "获取会议列表")
    @GetMapping("/meetings")
    public ResponseEntity<ApiResponse<List<OaMeetingDTO>>> getMeetings(
            @RequestParam(required = false) String status) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaMeetingDTO> meetings = meetingService.getMyMeetings(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(meetings));
    }

    @Operation(summary = "获取会议详情")
    @GetMapping("/meetings/{id}")
    public ResponseEntity<ApiResponse<OaMeetingDTO>> getMeetingDetail(
            @PathVariable @Parameter(description = "会议 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        OaMeetingDTO meeting = meetingService.getMeetingDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(meeting));
    }

    @Operation(summary = "更新会议")
    @PutMapping("/meetings/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateMeeting(
            @PathVariable @Parameter(description = "会议 ID") Long id,
            @RequestBody @Parameter(description = "会议更新请求") OaMeetingRequest request) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = meetingService.updateMeeting(id, request, userId);
        return ResponseEntity.ok(ApiResponse.success("更新会议成功", result));
    }

    @Operation(summary = "取消会议")
    @DeleteMapping("/meetings/{id}")
    public ResponseEntity<ApiResponse<Boolean>> cancelMeeting(
            @PathVariable @Parameter(description = "会议 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = meetingService.cancelMeeting(id, userId);
        return ResponseEntity.ok(ApiResponse.success("取消会议成功", result));
    }

    @Operation(summary = "添加会议纪要")
    @PostMapping("/meetings/{id}/minutes")
    public ResponseEntity<ApiResponse<Boolean>> addMinutes(
            @PathVariable @Parameter(description = "会议 ID") Long id,
            @RequestBody @Parameter(description = "会议纪要内容") Map<String, String> body) {
        Long userId = getCurrentUserId().longValue();
        String content = body.get("content");
        
        boolean result = meetingService.addMinutes(id, content, userId);
        return ResponseEntity.ok(ApiResponse.success("添加纪要成功", result));
    }

    @Operation(summary = "我的会议")
    @GetMapping("/meetings/my")
    public ResponseEntity<ApiResponse<List<OaMeetingDTO>>> getMyMeetings(
            @RequestParam(required = false) String status) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaMeetingDTO> meetings = meetingService.getMyMeetings(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(meetings));
    }

    @Operation(summary = "创建任务")
    @PostMapping("/tasks")
    public ResponseEntity<ApiResponse<Long>> createTask(
            @RequestBody @Parameter(description = "任务创建请求") OaTaskRequest request) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        Long taskId = taskService.createTask(request, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("创建任务成功", taskId));
    }

    @Operation(summary = "获取任务列表")
    @GetMapping("/tasks")
    public ResponseEntity<ApiResponse<List<OaTaskDTO>>> getTasks(
            @RequestParam(required = false) String status) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaTaskDTO> tasks = taskService.getMyTasks(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @Operation(summary = "获取任务详情")
    @GetMapping("/tasks/{id}")
    public ResponseEntity<ApiResponse<OaTaskDTO>> getTaskDetail(
            @PathVariable @Parameter(description = "任务 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        OaTaskDTO task = taskService.getTaskDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(task));
    }

    @Operation(summary = "更新任务")
    @PutMapping("/tasks/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateTask(
            @PathVariable @Parameter(description = "任务 ID") Long id,
            @RequestBody @Parameter(description = "任务更新请求") OaTaskRequest request) {
        Long userId = getCurrentUserId().longValue();
        
        boolean success = true;
        if (request.getAssigneeId() != null) {
            success = taskService.assignTask(id, request.getAssigneeId(), userId);
        }
        
        return ResponseEntity.ok(ApiResponse.success("更新任务成功", success));
    }

    @Operation(summary = "取消任务")
    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<ApiResponse<Boolean>> cancelTask(
            @PathVariable @Parameter(description = "任务 ID") Long id,
            @RequestBody(required = false) @Parameter(description = "取消原因") Map<String, String> body) {
        Long userId = getCurrentUserId().longValue();
        String reason = body != null ? body.get("reason") : null;
        
        boolean result = taskService.cancelTask(id, reason, userId);
        return ResponseEntity.ok(ApiResponse.success("取消任务成功", result));
    }

    @Operation(summary = "更新任务进度")
    @PostMapping("/tasks/{id}/progress")
    public ResponseEntity<ApiResponse<Boolean>> updateProgress(
            @PathVariable @Parameter(description = "任务 ID") Long id,
            @RequestBody @Parameter(description = "进度更新请求") Map<String, Object> body) {
        Integer progress = (Integer) body.get("progress");
        String description = (String) body.get("description");
        Long userId = getCurrentUserId().longValue();
        
        boolean result = taskService.updateProgress(id, progress, description, userId);
        return ResponseEntity.ok(ApiResponse.success("更新进度成功", result));
    }

    @Operation(summary = "完成任务")
    @PostMapping("/tasks/{id}/complete")
    public ResponseEntity<ApiResponse<Boolean>> completeTask(
            @PathVariable @Parameter(description = "任务 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = taskService.completeTask(id, userId);
        return ResponseEntity.ok(ApiResponse.success("完成任务成功", result));
    }

    @Operation(summary = "我的任务")
    @GetMapping("/tasks/my")
    public ResponseEntity<ApiResponse<List<OaTaskDTO>>> getMyTasks(
            @RequestParam(required = false) String status) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaTaskDTO> tasks = taskService.getMyTasks(merchantId, userId, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @Operation(summary = "上传资料")
    @PostMapping("/materials/upload")
    public ResponseEntity<ApiResponse<Long>> uploadMaterial(
            @RequestParam @Parameter(description = "文件") MultipartFile file,
            @RequestParam @Parameter(description = "资料标题") String title,
            @RequestParam(required = false) @Parameter(description = "资料描述") String description,
            @RequestParam(required = false) @Parameter(description = "权限设置") String permission) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        Long materialId = materialService.uploadMaterial(file, title, description, permission, merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success("上传资料成功", materialId));
    }

    @Operation(summary = "获取资料列表")
    @GetMapping("/materials")
    public ResponseEntity<ApiResponse<List<OaMaterialDTO>>> getMaterials(
            @RequestParam(required = false) String keyword) {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaMaterialDTO> materials;
        if (keyword != null && !keyword.isEmpty()) {
            materials = materialService.searchMaterials(merchantId, userId, keyword);
        } else {
            materials = materialService.getMyMaterials(merchantId, userId);
        }
        return ResponseEntity.ok(ApiResponse.success(materials));
    }

    @Operation(summary = "获取资料详情")
    @GetMapping("/materials/{id}")
    public ResponseEntity<ApiResponse<OaMaterialDTO>> getMaterialDetail(
            @PathVariable @Parameter(description = "资料 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        OaMaterialDTO material = materialService.getMaterialDetail(id, userId);
        return ResponseEntity.ok(ApiResponse.success(material));
    }

    @Operation(summary = "删除资料")
    @DeleteMapping("/materials/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteMaterial(
            @PathVariable @Parameter(description = "资料 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = materialService.deleteMaterial(id, userId);
        return ResponseEntity.ok(ApiResponse.success("删除资料成功", result));
    }

    @Operation(summary = "下载资料")
    @PostMapping("/materials/{id}/download")
    public ResponseEntity<ApiResponse<Boolean>> downloadMaterial(
            @PathVariable @Parameter(description = "资料 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = materialService.downloadMaterial(id, userId);
        return ResponseEntity.ok(ApiResponse.success("下载成功", result));
    }

    @Operation(summary = "更新资料权限")
    @PutMapping("/materials/{id}/permission")
    public ResponseEntity<ApiResponse<Boolean>> updatePermission(
            @PathVariable @Parameter(description = "资料 ID") Long id,
            @RequestBody @Parameter(description = "权限设置") Map<String, String> body) {
        String permission = body.get("permission");
        Long userId = getCurrentUserId().longValue();
        
        boolean result = materialService.updatePermission(id, permission, userId);
        return ResponseEntity.ok(ApiResponse.success("更新权限成功", result));
    }

    @Operation(summary = "我的资料")
    @GetMapping("/materials/my")
    public ResponseEntity<ApiResponse<List<OaMaterialDTO>>> getMyMaterials() {
        Long merchantId = getCurrentMerchantId().longValue();
        Long userId = getCurrentUserId().longValue();
        
        List<OaMaterialDTO> materials = materialService.getMyMaterials(merchantId, userId);
        return ResponseEntity.ok(ApiResponse.success(materials));
    }

    @Operation(summary = "获取提醒列表")
    @GetMapping("/reminders")
    public ResponseEntity<ApiResponse<List<OaReminder>>> getReminders(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Boolean isRead,
            @RequestParam(defaultValue = "50") int limit) {
        Long userId = getCurrentUserId().longValue();
        
        List<OaReminder> reminders = reminderService.getMyReminders(userId, type, isRead, limit);
        return ResponseEntity.ok(ApiResponse.success(reminders));
    }

    @Operation(summary = "获取未读数量")
    @GetMapping("/reminders/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> getUnreadCount() {
        Long userId = getCurrentUserId().longValue();
        
        Map<String, Integer> counts = new HashMap<>();
        counts.put("total", reminderService.getUnreadCount(userId));
        
        return ResponseEntity.ok(ApiResponse.success(counts));
    }

    @Operation(summary = "标记已读")
    @PostMapping("/reminders/{id}/read")
    public ResponseEntity<ApiResponse<Boolean>> markAsRead(
            @PathVariable @Parameter(description = "提醒 ID") Long id) {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = reminderService.markAsRead(id, userId);
        return ResponseEntity.ok(ApiResponse.success("标记成功", result));
    }

    @Operation(summary = "清除已读提醒")
    @DeleteMapping("/reminders/read")
    public ResponseEntity<ApiResponse<Boolean>> clearReadReminders() {
        Long userId = getCurrentUserId().longValue();
        
        boolean result = reminderService.clearReadReminders(userId);
        return ResponseEntity.ok(ApiResponse.success("清除成功", result));
    }

    @Operation(summary = "生成测试提醒（开发环境使用）")
    @PostMapping("/reminders/test")
    public ResponseEntity<ApiResponse<String>> generateTestReminders() {
        Long userId = getCurrentUserId().longValue();
        
        reminderTestUtil.generateTestReminders(userId);
        return ResponseEntity.ok(ApiResponse.success("测试提醒生成成功"));
    }
}
