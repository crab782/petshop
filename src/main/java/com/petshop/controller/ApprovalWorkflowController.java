package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ApprovalActionRequest;
import com.petshop.dto.ApprovalWorkflowRequest;
import com.petshop.entity.ApprovalHistory;
import com.petshop.entity.ApprovalWorkflow;
import com.petshop.service.ApprovalWorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "审批流程管理", description = "审批流程创建、流转和查询相关接口")
@RestController
@RequestMapping("/api/v1/approvals")
@Validated
public class ApprovalWorkflowController {

    @Autowired
    private ApprovalWorkflowService approvalWorkflowService;

    @Operation(summary = "创建审批流程", description = "创建新的审批流程")
    @PostMapping
    public ResponseEntity<ApiResponse<ApprovalWorkflow>> createWorkflow(
            @Parameter(description = "审批流程信息") @Valid @RequestBody ApprovalWorkflowRequest request) {
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.createWorkflow(request);
            return ResponseEntity.ok(ApiResponse.success("审批流程创建成功", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建审批流程失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审批通过", description = "审批人通过当前审批节点")
    @PostMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<ApprovalWorkflow>> approve(
            @Parameter(description = "审批流程ID", example = "1") @PathVariable Long id,
            @Parameter(description = "审批操作信息") @Valid @RequestBody ApprovalActionRequest request) {
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.approve(id, request);
            return ResponseEntity.ok(ApiResponse.success("审批通过", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审批拒绝", description = "审批人拒绝当前审批申请")
    @PostMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<ApprovalWorkflow>> reject(
            @Parameter(description = "审批流程ID", example = "1") @PathVariable Long id,
            @Parameter(description = "审批操作信息") @Valid @RequestBody ApprovalActionRequest request) {
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.reject(id, request);
            return ResponseEntity.ok(ApiResponse.success("审批已拒绝", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审批操作失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取审批详情", description = "根据ID获取审批流程详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ApprovalWorkflow>> getWorkflow(
            @Parameter(description = "审批流程ID", example = "1") @PathVariable Long id) {
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.getWorkflowById(id);
            return ResponseEntity.ok(ApiResponse.success(workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取审批详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取待审批列表", description = "获取当前用户的待审批列表")
    @GetMapping("/pending/{userId}")
    public ResponseEntity<ApiResponse<List<ApprovalWorkflow>>> getPendingApprovals(
            @Parameter(description = "用户ID", example = "1") @PathVariable Long userId) {
        try {
            List<ApprovalWorkflow> workflows = approvalWorkflowService.getMyPendingApprovals(userId);
            return ResponseEntity.ok(ApiResponse.success(workflows));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取待审批列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取审批历史", description = "获取指定审批流程的操作历史记录")
    @GetMapping("/{id}/history")
    public ResponseEntity<ApiResponse<List<ApprovalHistory>>> getWorkflowHistory(
            @Parameter(description = "审批流程ID", example = "1") @PathVariable Long id) {
        try {
            List<ApprovalHistory> history = approvalWorkflowService.getWorkflowHistory(id);
            return ResponseEntity.ok(ApiResponse.success(history));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取审批历史失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取我的申请列表", description = "获取当前用户提交的审批申请列表")
    @GetMapping("/my-applications/{userId}")
    public ResponseEntity<ApiResponse<List<ApprovalWorkflow>>> getMyApplications(
            @Parameter(description = "用户ID", example = "1") @PathVariable Long userId) {
        try {
            List<ApprovalWorkflow> workflows = approvalWorkflowService.getMyApplications(userId);
            return ResponseEntity.ok(ApiResponse.success(workflows));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取申请列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "撤回审批", description = "申请人撤回审批申请")
    @PostMapping("/{id}/withdraw")
    public ResponseEntity<ApiResponse<ApprovalWorkflow>> withdraw(
            @Parameter(description = "审批流程ID", example = "1") @PathVariable Long id,
            @Parameter(description = "用户ID", example = "1") @RequestParam Long userId) {
        try {
            ApprovalWorkflow workflow = approvalWorkflowService.withdraw(id, userId);
            return ResponseEntity.ok(ApiResponse.success("审批已撤回", workflow));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "撤回审批失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取待审批数量", description = "获取当前用户的待审批数量")
    @GetMapping("/pending-count/{userId}")
    public ResponseEntity<ApiResponse<Integer>> getPendingCount(
            @Parameter(description = "用户ID", example = "1") @PathVariable Long userId) {
        try {
            int count = approvalWorkflowService.getPendingCount(userId);
            return ResponseEntity.ok(ApiResponse.success(count));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取待审批数量失败：" + e.getMessage()));
        }
    }
}
