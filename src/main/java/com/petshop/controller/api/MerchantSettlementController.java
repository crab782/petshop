package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.SettlementConfirmRequest;
import com.petshop.dto.SettlementGenerateRequest;
import com.petshop.entity.MerchantSettlement;
import com.petshop.service.MerchantSettlementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "商家结算管理", description = "商家结算单相关接口")
@RestController
@RequestMapping("/api/v1/settlements")
public class MerchantSettlementController {

    private final MerchantSettlementService merchantSettlementService;

    public MerchantSettlementController(MerchantSettlementService merchantSettlementService) {
        this.merchantSettlementService = merchantSettlementService;
    }

    private Long getCurrentMerchantId() {
        return 1L;
    }

    private Long getCurrentUserId() {
        return 1L;
    }

    @Operation(summary = "生成月度结算单")
    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<MerchantSettlement>> generateSettlement(
            @Valid @RequestBody @Parameter(description = "结算单生成请求") SettlementGenerateRequest request) {
        MerchantSettlement settlement = merchantSettlementService.generateMonthlySettlement(
                request.getMerchantId(), 
                request.getPeriod()
        );
        return ResponseEntity.ok(ApiResponse.success(settlement, "结算单生成成功"));
    }

    @Operation(summary = "确认结算单")
    @PostMapping("/{id}/confirm")
    public ResponseEntity<ApiResponse<MerchantSettlement>> confirmSettlement(
            @PathVariable @Parameter(description = "结算单ID") Long id,
            @Valid @RequestBody @Parameter(description = "确认请求") SettlementConfirmRequest request) {
        if (request.getConfirmBy() == null) {
            request.setConfirmBy(getCurrentUserId());
        }
        MerchantSettlement settlement = merchantSettlementService.confirmSettlement(id, request);
        return ResponseEntity.ok(ApiResponse.success(settlement, "结算单确认成功"));
    }

    @Operation(summary = "提出异议")
    @PostMapping("/{id}/objection")
    public ResponseEntity<ApiResponse<MerchantSettlement>> raiseObjection(
            @PathVariable @Parameter(description = "结算单ID") Long id,
            @RequestBody @Parameter(description = "异议请求") Map<String, String> body) {
        String reason = body.get("reason");
        if (reason == null || reason.trim().isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "异议原因不能为空"));
        }
        MerchantSettlement settlement = merchantSettlementService.raiseObjection(id, reason);
        return ResponseEntity.ok(ApiResponse.success(settlement, "异议提交成功"));
    }

    @Operation(summary = "获取结算单详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MerchantSettlement>> getSettlementById(
            @PathVariable @Parameter(description = "结算单ID") Long id) {
        MerchantSettlement settlement = merchantSettlementService.getSettlementById(id);
        return ResponseEntity.ok(ApiResponse.success(settlement));
    }

    @Operation(summary = "获取商家结算列表")
    @GetMapping("/merchant/{merchantId}")
    public ResponseEntity<ApiResponse<List<MerchantSettlement>>> getSettlementsByMerchant(
            @PathVariable @Parameter(description = "商家ID") Long merchantId) {
        List<MerchantSettlement> settlements = merchantSettlementService.getSettlementsByMerchant(merchantId);
        return ResponseEntity.ok(ApiResponse.success(settlements));
    }

    @Operation(summary = "按状态获取商家结算列表")
    @GetMapping("/merchant/{merchantId}/status/{status}")
    public ResponseEntity<ApiResponse<List<MerchantSettlement>>> getSettlementsByMerchantAndStatus(
            @PathVariable @Parameter(description = "商家ID") Long merchantId,
            @PathVariable @Parameter(description = "结算单状态") String status) {
        List<MerchantSettlement> settlements = merchantSettlementService.getSettlementsByMerchantAndStatus(merchantId, status);
        return ResponseEntity.ok(ApiResponse.success(settlements));
    }

    @Operation(summary = "处理异议")
    @PostMapping("/{id}/objection/handle")
    public ResponseEntity<ApiResponse<Boolean>> handleObjection(
            @PathVariable @Parameter(description = "结算单ID") Long id,
            @RequestBody @Parameter(description = "处理请求") Map<String, String> body) {
        String status = body.get("status");
        String result = body.get("result");

        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "处理状态不能为空"));
        }

        if (!"resolved".equals(status) && !"rejected".equals(status)) {
            return ResponseEntity.ok(ApiResponse.error(400, "处理状态必须为resolved或rejected"));
        }

        merchantSettlementService.handleObjection(id, status, result);
        return ResponseEntity.ok(ApiResponse.success(true, "异议处理成功"));
    }

    @Operation(summary = "获取结算统计")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettlementStats() {
        Long merchantId = getCurrentMerchantId();
        List<MerchantSettlement> allSettlements = merchantSettlementService.getSettlementsByMerchant(merchantId);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCount", allSettlements.size());
        stats.put("pendingCount", allSettlements.stream().filter(s -> "pending".equals(s.getStatus())).count());
        stats.put("confirmedCount", allSettlements.stream().filter(s -> "confirmed".equals(s.getStatus())).count());
        stats.put("totalSettlementAmount", allSettlements.stream()
                .map(MerchantSettlement::getSettlementAmount)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));

        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
