package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.bi.BiRecommendation;
import com.petshop.service.bi.BiRecommendationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "BI 建议管理", description = "BI 决策支持 - 建议管理接口")
@RestController
@RequestMapping("/api/admin/bi/recommendations")
@RequiredArgsConstructor
public class BiRecommendationController {

    private final BiRecommendationService biRecommendationService;

    @Operation(summary = "获取运营建议", description = "获取所有运营相关的建议")
    @GetMapping("/operational")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BiRecommendation>> getOperationalRecommendations() {
        List<BiRecommendation> recommendations = biRecommendationService.getOperationalRecommendations();
        return ApiResponse.success(recommendations);
    }

    @Operation(summary = "获取营销建议", description = "获取所有营销相关的建议")
    @GetMapping("/marketing")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BiRecommendation>> getMarketingRecommendations() {
        List<BiRecommendation> recommendations = biRecommendationService.getMarketingRecommendations();
        return ApiResponse.success(recommendations);
    }

    @Operation(summary = "获取产品优化建议", description = "获取所有产品优化相关的建议")
    @GetMapping("/product-optimization")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BiRecommendation>> getProductOptimizationSuggestions() {
        List<BiRecommendation> suggestions = biRecommendationService.getProductOptimizationSuggestions();
        return ApiResponse.success(suggestions);
    }

    @Operation(summary = "获取店铺管理建议", description = "获取所有店铺管理相关的建议")
    @GetMapping("/shop-management")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BiRecommendation>> getShopManagementSuggestions() {
        List<BiRecommendation> suggestions = biRecommendationService.getShopManagementSuggestions();
        return ApiResponse.success(suggestions);
    }

    @Operation(summary = "获取建议列表", description = "分页获取所有建议，支持筛选")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<BiRecommendation>> getRecommendations(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "建议类型") @RequestParam(required = false) String type,
            @Parameter(description = "业务域") @RequestParam(required = false) String businessDomain,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        Page<BiRecommendation> page = new Page<>(current, size);
        Page<BiRecommendation> result = biRecommendationService.getRecommendations(page, type, businessDomain, status);
        return ApiResponse.success(result);
    }

    @Operation(summary = "获取建议详情", description = "根据 ID 获取建议详情")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiRecommendation> getRecommendationById(
            @Parameter(description = "建议 ID", required = true) @PathVariable Long id) {
        BiRecommendation recommendation = biRecommendationService.getRecommendationById(id);
        return ApiResponse.success(recommendation);
    }

    @Operation(summary = "提交反馈", description = "对建议提交反馈意见")
    @PostMapping("/feedback")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> submitFeedback(
            @Parameter(description = "建议 ID", required = true) @RequestParam Long recommendationId,
            @Parameter(description = "反馈内容", required = true) @RequestParam String feedback) {
        biRecommendationService.submitFeedback(recommendationId, feedback);
        return ApiResponse.success(null, "反馈提交成功");
    }

    @Operation(summary = "采纳建议", description = "标记建议为已采纳")
    @PostMapping("/{id}/adopt")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> adoptRecommendation(
            @Parameter(description = "建议 ID", required = true) @PathVariable Long id,
            @Parameter(description = "采纳人", required = true) @RequestParam String adoptedBy) {
        biRecommendationService.adoptRecommendation(id, adoptedBy);
        return ApiResponse.success(null, "建议已采纳");
    }

    @Operation(summary = "生成建议", description = "手动触发 BI 建议生成")
    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> generateRecommendations() {
        biRecommendationService.generateRecommendations();
        return ApiResponse.success(null, "建议生成成功");
    }
}
