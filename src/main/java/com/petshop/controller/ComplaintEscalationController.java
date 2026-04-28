package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ComplaintEscalationRequest;
import com.petshop.entity.cs.ComplaintEscalation;
import com.petshop.service.ComplaintEscalationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "投诉升级管理", description = "投诉升级检测、自动升级和通知相关接口")
@RestController
@RequestMapping("/api/v1/complaints")
@Validated
public class ComplaintEscalationController {

    @Autowired
    private ComplaintEscalationService complaintEscalationService;

    @Operation(summary = "检查并升级投诉", description = "检查投诉是否满足升级条件，满足则自动升级")
    @PostMapping("/check/{complaintId}")
    public ResponseEntity<ApiResponse<ComplaintEscalation>> checkAndEscalate(
            @Parameter(description = "投诉ID", example = "1") @PathVariable Long complaintId) {
        try {
            ComplaintEscalation escalation = complaintEscalationService.checkAndEscalate(complaintId);
            if (escalation != null) {
                return ResponseEntity.ok(ApiResponse.success("投诉已自动升级", escalation));
            } else {
                return ResponseEntity.ok(ApiResponse.success("投诉暂不满足升级条件", null));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "检查升级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "升级投诉", description = "手动升级投诉到更高级别处理")
    @PostMapping("/escalate")
    public ResponseEntity<ApiResponse<ComplaintEscalation>> escalateComplaint(
            @Parameter(description = "升级请求") @Valid @RequestBody ComplaintEscalationRequest request) {
        try {
            ComplaintEscalation escalation = complaintEscalationService.escalateComplaint(request);
            return ResponseEntity.ok(ApiResponse.success("投诉升级成功", escalation));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "升级失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "按状态查询升级记录", description = "根据状态查询投诉升级记录列表")
    @GetMapping("/status/{status}")
    public ResponseEntity<ApiResponse<List<ComplaintEscalation>>> getEscalationsByStatus(
            @Parameter(description = "状态", example = "pending") @PathVariable String status) {
        List<ComplaintEscalation> escalations = complaintEscalationService.getEscalationsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(escalations));
    }

    @Operation(summary = "查询投诉的升级记录", description = "根据投诉ID查询所有升级记录")
    @GetMapping("/{complaintId}/escalations")
    public ResponseEntity<ApiResponse<List<ComplaintEscalation>>> getEscalationsByComplaint(
            @Parameter(description = "投诉ID", example = "1") @PathVariable Long complaintId) {
        List<ComplaintEscalation> escalations = complaintEscalationService.getEscalationsByComplaint(complaintId);
        return ResponseEntity.ok(ApiResponse.success(escalations));
    }

    @Operation(summary = "获取升级记录详情", description = "根据升级ID获取详细信息")
    @GetMapping("/escalations/{escalationId}")
    public ResponseEntity<ApiResponse<ComplaintEscalation>> getEscalation(
            @Parameter(description = "升级记录ID", example = "1") @PathVariable Long escalationId) {
        ComplaintEscalation escalation = complaintEscalationService.getById(escalationId);
        if (escalation == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "升级记录不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(escalation));
    }

    @Operation(summary = "审批升级记录", description = "审批投诉升级申请")
    @PostMapping("/escalations/{escalationId}/approve")
    public ResponseEntity<ApiResponse<Boolean>> approveEscalation(
            @Parameter(description = "升级记录ID", example = "1") @PathVariable Long escalationId,
            @Parameter(description = "审批人ID", example = "1") @RequestParam Integer approverId,
            @Parameter(description = "审批人姓名", example = "管理员") @RequestParam String approverName,
            @Parameter(description = "是否通过", example = "true") @RequestParam boolean approved,
            @Parameter(description = "审批意见", example = "同意升级") @RequestParam(required = false) String comment) {
        try {
            boolean result = complaintEscalationService.approveEscalation(escalationId, approverId, approverName, approved, comment);
            return ResponseEntity.ok(ApiResponse.success(approved ? "升级已批准" : "升级已拒绝", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "审批失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发送升级通知", description = "手动发送升级通知")
    @PostMapping("/escalations/{escalationId}/notify")
    public ResponseEntity<ApiResponse<Void>> notifyEscalation(
            @Parameter(description = "升级记录ID", example = "1") @PathVariable Long escalationId) {
        try {
            complaintEscalationService.notifyEscalation(escalationId);
            return ResponseEntity.ok(ApiResponse.success("通知发送成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发送通知失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "检查超时升级", description = "检查所有待处理的升级记录是否超时")
    @PostMapping("/escalations/check-timeout")
    public ResponseEntity<ApiResponse<Void>> checkTimeout() {
        try {
            complaintEscalationService.checkTimeout();
            return ResponseEntity.ok(ApiResponse.success("超时检查完成", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "超时检查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取投诉升级次数", description = "获取指定投诉的升级次数")
    @GetMapping("/{complaintId}/escalation-count")
    public ResponseEntity<ApiResponse<Integer>> getEscalationCount(
            @Parameter(description = "投诉ID", example = "1") @PathVariable Long complaintId) {
        int count = complaintEscalationService.getEscalationCount(complaintId);
        return ResponseEntity.ok(ApiResponse.success(count));
    }
}
