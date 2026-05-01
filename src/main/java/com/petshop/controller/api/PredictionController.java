package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.PredictionRequest;
import com.petshop.dto.PredictionResult;
import com.petshop.dto.ReplenishmentSuggestion;
import com.petshop.service.PredictionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/predictions")
@Tag(name = "预测决策支持", description = "库存补货预测、医疗资源调度、供需匹配分析等预测决策API")
@Validated
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @PostMapping("/inventory")
    @Operation(summary = "库存补货预测", description = "根据历史销售数据预测商品库存补货需求")
    public ApiResponse<PredictionResult> predictInventory(
            @Valid @RequestBody InventoryPredictionRequest request) {

        PredictionResult result = predictionService.predictInventoryReplenishment(
                request.getMerchantId(),
                request.getProductId()
        );

        return ApiResponse.success(result);
    }

    @PostMapping("/medical-resource")
    @Operation(summary = "医疗资源需求预测", description = "预测医疗资源需求，优化资源调度")
    public ApiResponse<PredictionResult> predictMedicalResource(
            @Valid @RequestBody MedicalResourcePredictionRequest request) {

        PredictionResult result = predictionService.predictMedicalResourceDemand(
                request.getMerchantId(),
                request.getResourceType()
        );

        return ApiResponse.success(result);
    }

    @PostMapping("/supply-demand")
    @Operation(summary = "供需匹配分析", description = "分析特定宠物品种和区域的供需匹配情况")
    public ApiResponse<PredictionResult> analyzeSupplyDemand(
            @Valid @RequestBody SupplyDemandAnalysisRequest request) {

        PredictionResult result = predictionService.analyzeSupplyDemandMatch(
                request.getPetBreed(),
                request.getRegion()
        );

        return ApiResponse.success(result);
    }

    @GetMapping("/replenishment-suggestions/{merchantId}")
    @Operation(summary = "获取补货建议列表", description = "获取指定商家的所有商品补货建议")
    public ApiResponse<List<ReplenishmentSuggestion>> getReplenishmentSuggestions(
            @Parameter(description = "商家ID", required = true)
            @PathVariable @NotNull(message = "商家ID不能为空") Long merchantId) {

        List<ReplenishmentSuggestion> suggestions = predictionService.getReplenishmentSuggestions(merchantId);

        return ApiResponse.success(suggestions);
    }

    @GetMapping("/inventory-predictions/{merchantId}")
    @Operation(summary = "获取库存预测列表", description = "获取指定商家的库存预测数据")
    public ApiResponse<List<PredictionResult>> getInventoryPredictions(
            @Parameter(description = "商家ID", required = true)
            @PathVariable @NotNull(message = "商家ID不能为空") Long merchantId,
            @Parameter(description = "预测天数")
            @RequestParam(defaultValue = "7") Integer days) {

        List<ReplenishmentSuggestion> suggestions = predictionService.getReplenishmentSuggestions(merchantId);

        List<PredictionResult> results = suggestions.stream()
                .map(this::convertToPredictionResult)
                .toList();

        return ApiResponse.success(results);
    }

    @PostMapping("/refresh/{merchantId}")
    @Operation(summary = "刷新预测数据", description = "刷新指定商家的所有预测数据")
    public ApiResponse<Void> refreshPredictions(
            @Parameter(description = "商家ID", required = true)
            @PathVariable @NotNull(message = "商家ID不能为空") Long merchantId) {

        predictionService.refreshPredictions(merchantId);

        return ApiResponse.success(null, "预测数据刷新成功");
    }

    @GetMapping("/prediction/{id}")
    @Operation(summary = "获取预测详情", description = "根据ID获取预测详情")
    public ApiResponse<PredictionResult> getPredictionById(
            @Parameter(description = "预测ID", required = true)
            @PathVariable @NotNull(message = "预测ID不能为空") Long id,
            @Parameter(description = "预测类型", required = true)
            @RequestParam @NotNull(message = "预测类型不能为空") String predictionType) {

        PredictionResult result = predictionService.getPredictionById(id, predictionType);

        if (result == null) {
            return ApiResponse.error(404, "预测数据不存在");
        }

        return ApiResponse.success(result);
    }

    @PutMapping("/prediction/{id}/accuracy")
    @Operation(summary = "更新预测准确率", description = "根据实际值更新预测准确率")
    public ApiResponse<Void> updatePredictionAccuracy(
            @Parameter(description = "预测ID", required = true)
            @PathVariable @NotNull(message = "预测ID不能为空") Long id,
            @Parameter(description = "预测类型", required = true)
            @RequestParam @NotNull(message = "预测类型不能为空") String predictionType,
            @Parameter(description = "实际值", required = true)
            @RequestParam @NotNull(message = "实际值不能为空") Integer actualValue) {

        predictionService.updatePredictionAccuracy(id, predictionType, actualValue);

        return ApiResponse.success(null, "预测准确率更新成功");
    }

    private PredictionResult convertToPredictionResult(ReplenishmentSuggestion suggestion) {
        PredictionResult result = new PredictionResult();
        result.setId(suggestion.getId());
        result.setPredictionType("INVENTORY_REPLENISHMENT");
        result.setMerchantId(suggestion.getMerchantId());
        result.setProductId(suggestion.getProductId());
        result.setProductName(suggestion.getProductName());
        result.setPredictedValue(suggestion.getReplenishmentQuantity());
        result.setConfidenceLevel(suggestion.getConfidenceLevel());
        result.setTrend(suggestion.getSalesTrend());
        result.setRecommendation(suggestion.getRecommendation());
        result.setPriority(suggestion.getPriority());
        result.setPredictionDate(suggestion.getPredictionDate());
        result.setValidUntil(suggestion.getValidUntil());
        return result;
    }

    @lombok.Data
    public static class InventoryPredictionRequest {
        @NotNull(message = "商家ID不能为空")
        private Long merchantId;

        @NotNull(message = "商品ID不能为空")
        private Long productId;
    }

    @lombok.Data
    public static class MedicalResourcePredictionRequest {
        @NotNull(message = "商家ID不能为空")
        private Long merchantId;

        @NotNull(message = "资源类型不能为空")
        private String resourceType;
    }

    @lombok.Data
    public static class SupplyDemandAnalysisRequest {
        @NotNull(message = "宠物品种不能为空")
        private String petBreed;

        @NotNull(message = "区域不能为空")
        private String region;
    }
}
