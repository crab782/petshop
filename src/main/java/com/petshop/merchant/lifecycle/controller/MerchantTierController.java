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

import java.util.List;
import java.util.Map;

/**
 * 商户分层 Controller
 * 
 * 提供商户分层管理的 API 接口，包括查询、调整、权益管理、统计等功能
 * 
 * @author PetShop
 * @since 2026-05-07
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
        MerchantTierDTO tier = merchantTierService.getTierByMerchantId(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", tier
        );
    }

    @Operation(summary = "获取分层权益", description = "根据分层等级获取对应的权益列表")
    @GetMapping("/benefits")
    public Map<String, Object> getTierBenefits(
            @Parameter(description = "分层等级") @RequestParam String tierLevel) {
        List<TierBenefitsDTO> benefits = merchantTierService.getTierBenefits(tierLevel);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", benefits
        );
    }

    @Operation(summary = "调整分层", description = "管理端手动调整商户分层等级")
    @PutMapping("/{id}/adjust")
    public Map<String, Object> adjustTier(
            @Parameter(description = "商户 ID") @PathVariable Long id,
            @Valid @RequestBody TierAdjustRequest request) {
        request.setMerchantId(id);
        MerchantTierDTO tier = merchantTierService.adjustTier(request);
        return Map.of(
                "code", 200,
                "message", "分层调整成功",
                "data", tier
        );
    }

    @Operation(summary = "分层列表", description = "管理端查询商户分层列表")
    @GetMapping("/list")
    public Map<String, Object> getTierList(
            @Parameter(description = "分层等级") @RequestParam(required = false) String tierLevel,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") int pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") int pageSize) {
        Map<String, Object> result = merchantTierService.getTierList(tierLevel, pageNum, pageSize);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", result
        );
    }

    @Operation(summary = "分层统计", description = "管理端获取商户分层统计数据")
    @GetMapping("/statistics")
    public Map<String, Object> getTierStatistics() {
        TierStatisticsDTO statistics = merchantTierService.getTierStatistics();
        return Map.of(
                "code", 200,
                "message", "success",
                "data", statistics
        );
    }

    @Operation(summary = "获取分层变更日志", description = "获取商户分层变更历史记录")
    @GetMapping("/{merchantId}/logs")
    public Map<String, Object> getTierChangeLogs(
            @Parameter(description = "商户 ID") @PathVariable Long merchantId) {
        List<TierChangeLogDTO> logs = merchantTierService.getTierChangeLogs(merchantId);
        return Map.of(
                "code", 200,
                "message", "success",
                "data", logs
        );
    }
}
