package com.petshop.controller.api;

import com.petshop.dto.response.ApiResponse;
import com.petshop.service.bi.BiPredictionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "BI 预测管理", description = "BI 决策支持 - 预测管理接口")
@RestController
@RequestMapping("/api/admin/bi/predictions")
@RequiredArgsConstructor
public class BiPredictionController {

    private final BiPredictionService biPredictionService;

    @Operation(summary = "销售趋势预测", description = "基于历史数据预测销售趋势")
    @GetMapping("/sales")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> predictSalesTrend(
            @Parameter(description = "开始日期 (yyyy-MM-dd)", required = true, example = "2024-01-01") 
            @RequestParam String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)", required = true, example = "2024-12-31") 
            @RequestParam String endDate,
            @Parameter(description = "周期 (day/week/month)", required = true, example = "month") 
            @RequestParam String period) {
        Map<String, Object> result = biPredictionService.predictSalesTrend(startDate, endDate, period);
        return ApiResponse.success(result);
    }

    @Operation(summary = "用户需求预测", description = "预测特定类别的用户需求")
    @GetMapping("/demand")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> predictUserDemand(
            @Parameter(description = "类别", required = true, example = "PET_FOOD") 
            @RequestParam String category,
            @Parameter(description = "预测月数", required = true, example = "6") 
            @RequestParam Integer months) {
        Map<String, Object> result = biPredictionService.predictUserDemand(category, months);
        return ApiResponse.success(result);
    }

    @Operation(summary = "市场趋势预测", description = "预测行业市场趋势")
    @GetMapping("/trend")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> predictMarketTrend(
            @Parameter(description = "行业", required = true, example = "PET_SERVICE") 
            @RequestParam String industry) {
        Map<String, Object> result = biPredictionService.predictMarketTrend(industry);
        return ApiResponse.success(result);
    }

    @Operation(summary = "季节性波动预测", description = "预测产品的季节性波动")
    @GetMapping("/seasonal")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> predictSeasonalFluctuation(
            @Parameter(description = "产品类型", required = true, example = "PET_TOY") 
            @RequestParam String productType) {
        Map<String, Object> result = biPredictionService.predictSeasonalFluctuation(productType);
        return ApiResponse.success(result);
    }

    @Operation(summary = "训练机器学习模型", description = "手动触发机器学习模型训练")
    @PostMapping("/train")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> trainMachineLearningModel() {
        biPredictionService.trainMachineLearningModel();
        return ApiResponse.success(null, "模型训练已启动");
    }

    @Operation(summary = "获取模型状态", description = "获取当前机器学习模型的状态")
    @GetMapping("/model/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getModelStatus() {
        Map<String, Object> status = biPredictionService.getModelStatus();
        return ApiResponse.success(status);
    }
}
