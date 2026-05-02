package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.*;
import com.petshop.entity.RefundApplication;
import com.petshop.entity.RefundTransaction;
import com.petshop.security.JwtTokenProvider;
import com.petshop.service.RefundApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/refund")
@Tag(name = "Refund Management", description = "Refund application and arbitration APIs")
public class RefundController {

    @Autowired
    private RefundApplicationService refundApplicationService;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @PostMapping("/apply")
    @Operation(summary = "Create refund application")
    @PreAuthorize("hasAnyRole('USER', 'MERCHANT', 'ADMIN')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> createRefundApplication(
            @Valid @RequestBody RefundApplicationRequest request) {
        
        Integer userId = getCurrentUserId();
        RefundApplication refund = refundApplicationService.createRefundApplication(request, userId);
        
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{refundId}")
    @Operation(summary = "Get refund application details")
    @PreAuthorize("hasAnyRole('USER', 'MERCHANT', 'ADMIN')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> getRefundApplication(
            @Parameter(description = "Refund ID") @PathVariable Integer refundId) {
        
        RefundApplication refund = refundApplicationService.getRefundApplication(refundId);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/list")
    @Operation(summary = "Get refund application list")
    @PreAuthorize("hasAnyRole('USER', 'MERCHANT', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<RefundApplicationResponse>>> getRefundApplications(
            @Parameter(description = "User ID") @RequestParam(required = false) Integer userId,
            @Parameter(description = "Merchant ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "Status") @RequestParam(required = false) String status,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size) {
        
        List<RefundApplication> refunds = refundApplicationService.getRefundApplications(
                userId, merchantId, status, page, size);
        
        List<RefundApplicationResponse> responses = refunds.stream()
                .map(this::convertToResponse)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @PostMapping("/auto-review/{refundId}")
    @Operation(summary = "Trigger auto review for refund")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> autoReviewRefund(
            @Parameter(description = "Refund ID") @PathVariable Integer refundId) {
        
        RefundApplication refund = refundApplicationService.autoReviewRefund(refundId);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/manual-review")
    @Operation(summary = "Manual review refund application")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> manualReviewRefund(
            @Valid @RequestBody ReviewRefundRequest request) {
        
        Integer reviewerId = getCurrentUserId();
        RefundApplication refund = refundApplicationService.manualReviewRefund(request, reviewerId);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/assign-arbitrator")
    @Operation(summary = "Assign arbitrator to refund")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> assignArbitrator(
            @Parameter(description = "Refund ID") @RequestParam Integer refundId,
            @Parameter(description = "Arbitrator ID") @RequestParam Integer arbitratorId) {
        
        Integer adminId = getCurrentUserId();
        RefundApplication refund = refundApplicationService.assignArbitrator(refundId, arbitratorId, adminId);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/submit-evidence")
    @Operation(summary = "Submit evidence for refund")
    @PreAuthorize("hasAnyRole('USER', 'MERCHANT')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> submitEvidence(
            @Valid @RequestBody SubmitEvidenceRequest request) {
        
        Integer userId = getCurrentUserId();
        RefundApplication refund = refundApplicationService.submitEvidence(request, userId);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/submit-decision")
    @Operation(summary = "Submit arbitration decision")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> submitDecision(
            @Valid @RequestBody ArbitrateRefundRequest request) {
        
        Integer adminId = getCurrentUserId();
        RefundApplication refund = refundApplicationService.submitDecision(request, adminId);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/execute/{refundId}")
    @Operation(summary = "Execute refund payment")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> executeRefund(
            @Parameter(description = "Refund ID") @PathVariable Integer refundId) {
        
        RefundTransaction transaction = refundApplicationService.executeRefund(refundId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("transactionId", transaction.getTransactionId());
        result.put("amount", transaction.getRefundAmount());
        result.put("status", transaction.getStatus());
        result.put("refundedAt", transaction.getRefundedAt());
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/stats")
    @Operation(summary = "Get refund statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRefundStats(
            @Parameter(description = "Start time") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "End time") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        Map<String, Object> stats = refundApplicationService.getRefundStats(startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/trend")
    @Operation(summary = "Get refund trend")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>> > getRefundTrend(
            @Parameter(description = "Start time") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "End time") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @Parameter(description = "Group by (day/week/month/hour)") @RequestParam(defaultValue = "day") String groupBy) {
        
        List<Map<String, Object>> trend = refundApplicationService.getRefundTrend(startTime, endTime, groupBy);
        return ResponseEntity.ok(ApiResponse.success(trend));
    }

    @GetMapping("/reasons")
    @Operation(summary = "Get refund reasons statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>> > getRefundReasons(
            @Parameter(description = "Start time") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "End time") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        List<Map<String, Object>> reasons = refundApplicationService.getRefundReasons(startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(reasons));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get refunds by user ID")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<RefundApplicationResponse>>> getRefundsByUser(
            @Parameter(description = "User ID") @PathVariable Integer userId) {
        
        List<RefundApplication> refunds = refundApplicationService.getRefundApplicationsByUserId(userId);
        List<RefundApplicationResponse> responses = refunds.stream()
                .map(this::convertToResponse)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @GetMapping("/merchant/{merchantId}")
    @Operation(summary = "Get refunds by merchant ID")
    @PreAuthorize("hasAnyRole('MERCHANT', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<RefundApplicationResponse>>> getRefundsByMerchant(
            @Parameter(description = "Merchant ID") @PathVariable Integer merchantId) {
        
        List<RefundApplication> refunds = refundApplicationService.getRefundApplicationsByMerchantId(merchantId);
        List<RefundApplicationResponse> responses = refunds.stream()
                .map(this::convertToResponse)
                .toList();
        
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @GetMapping("/count/status/{status}")
    @Operation(summary = "Count refunds by status")
    @PreAuthorize("hasAnyRole('ADMIN', 'MERCHANT')")
    public ResponseEntity<ApiResponse<Long>> countRefundsByStatus(
            @Parameter(description = "Status") @PathVariable String status) {
        
        Long count = refundApplicationService.countRefundsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(count));
    }

    @PutMapping("/{refundId}/status")
    @Operation(summary = "Update refund status")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public ResponseEntity<ApiResponse<RefundApplicationResponse>> updateRefundStatus(
            @Parameter(description = "Refund ID") @PathVariable Integer refundId,
            @Parameter(description = "New status") @RequestParam String status) {
        
        RefundApplication refund = refundApplicationService.updateRefundStatus(refundId, status);
        RefundApplicationResponse response = convertToResponse(refund);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    private RefundApplicationResponse convertToResponse(RefundApplication refund) {
        return RefundApplicationResponse.builder()
                .id(refund.getId())
                .refundNo(refund.getRefundNo())
                .orderType(refund.getOrderType())
                .orderId(refund.getOrderId())
                .orderNo(refund.getOrderNo())
                .userId(refund.getUserId())
                .merchantId(refund.getMerchantId())
                .refundType(refund.getRefundType())
                .refundAmount(refund.getRefundAmount())
                .originalAmount(refund.getOriginalAmount())
                .reasonType(refund.getReasonType())
                .reason(refund.getReason())
                .evidence(refund.getEvidence())
                .description(refund.getDescription())
                .status(refund.getStatus())
                .priorityLevel(refund.getPriorityLevel())
                .autoReviewResult(refund.getAutoReviewResult())
                .autoReviewReason(refund.getAutoReviewReason())
                .reviewResult(refund.getReviewResult())
                .reviewerId(refund.getReviewerId())
                .reviewerName(refund.getReviewerName())
                .reviewedAt(refund.getReviewedAt())
                .arbitratorId(refund.getArbitratorId())
                .arbitratorName(refund.getArbitratorName())
                .assignedAt(refund.getAssignedAt())
                .decisionResult(refund.getDecisionResult())
                .decisionReason(refund.getDecisionReason())
                .decidedAt(refund.getDecidedAt())
                .refundMethod(refund.getRefundMethod())
                .refundTransactionId(refund.getRefundTransactionId())
                .refundedAt(refund.getRefundedAt())
                .completionStatus(refund.getCompletionStatus())
                .createdAt(refund.getCreatedAt())
                .updatedAt(refund.getUpdatedAt())
                .build();
    }

    private Integer getCurrentUserId() {
        String token = tokenProvider.resolveToken();
        if (token != null) {
            Long userId = tokenProvider.getUserIdFromToken(token);
            return userId != null ? userId.intValue() : null;
        }
        return null;
    }
}
