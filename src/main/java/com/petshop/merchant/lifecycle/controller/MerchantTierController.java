package com.petshop.merchant.lifecycle.controller;

import com.petshop.merchant.lifecycle.dto.MerchantTierDTO;
import com.petshop.merchant.lifecycle.dto.TierAdjustRequest;
import com.petshop.merchant.lifecycle.dto.TierBenefitsDTO;
import com.petshop.merchant.lifecycle.dto.TierChangeLogDTO;
import com.petshop.merchant.lifecycle.dto.TierStatisticsDTO;
import com.petshop.merchant.lifecycle.service.MerchantTierService;
import com.petshop.merchant.lifecycle.service.TierBenefitsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 商户分层 Controller
 *
 * 提供商户分层管理的 API 接口，包括查询、调整、权益管理、规则与统计等功能。
 */
@RestController
@RequestMapping("/api/merchant/tier")
@RequiredArgsConstructor
@Tag(name = "商户分层管理", description = "商户分层等级管理相关接口")
public class MerchantTierController {

    private final MerchantTierService merchantTierService;
    private final TierBenefitsService tierBenefitsService;

    @Operation(summary = "查询商户分层", description = "根据商户 ID 查询商户的分层等级和权益信息")
    @GetMapping("/{merchantId}")
    public Map<String, Object> getTierByMerchantId(
            @Parameter(description = "商户 ID") @PathVariable Long merchantId) {
        return ok(merchantTierService.getTierByMerchantId(merchantId), "success");
    }

    @Operation(summary = "获取分层权益", description = "根据分层等级获取对应的权益列表")
    @GetMapping("/benefits")
    public Map<String, Object> getTierBenefits(
            @Parameter(description = "分层等级") @RequestParam String tierLevel) {
        List<TierBenefitsDTO> benefits = merchantTierService.getTierBenefits(tierLevel);
        return ok(benefits, "success");
    }

    @Operation(summary = "调整分层", description = "管理端手动调整商户分层等级（升级/降级）")
    @PutMapping("/{id}/adjust")
    public Map<String, Object> adjustTier(
            @Parameter(description = "商户 ID") @PathVariable Long id,
            @Valid @RequestBody TierAdjustRequest request) {
        request.setMerchantId(id);
        MerchantTierDTO tier = merchantTierService.adjustTier(request);
        return ok(tier, "分层调整成功");
    }

    @Operation(summary = "分层列表", description = "管理端分页查询商户分层列表")
    @GetMapping("/list")
    public Map<String, Object> getTierList(
            @Parameter(description = "分层等级") @RequestParam(required = false) String tierLevel,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize) {
        return ok(merchantTierService.getTierList(tierLevel, pageNum, pageSize), "success");
    }

    @Operation(summary = "分层统计", description = "管理端获取商户分层统计数据")
    @GetMapping("/statistics")
    public Map<String, Object> getTierStatistics() {
        TierStatisticsDTO statistics = merchantTierService.getTierStatistics();
        return ok(statistics, "success");
    }

    @Operation(summary = "分层规则", description = "获取各分层等级的升级门槛、权益与佣金规则")
    @GetMapping("/rules")
    public Map<String, Object> getTierRules() {
        return ok(merchantTierService.getTierRules(), "success");
    }

    @Operation(summary = "获取分层变更日志", description = "获取商户分层变更历史记录")
    @GetMapping("/{merchantId}/logs")
    public Map<String, Object> getTierChangeLogs(
            @Parameter(description = "商户 ID") @PathVariable Long merchantId) {
        List<TierChangeLogDTO> logs = merchantTierService.getTierChangeLogs(merchantId);
        return ok(logs, "success");
    }

    private Map<String, Object> ok(Object data, String message) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("code", 200);
        result.put("message", message);
        result.put("data", data);
        return result;
    }
}
