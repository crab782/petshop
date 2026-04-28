package com.petshop.controller.api;

import com.petshop.dto.analytics.PredictionDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.analytics.AnalyticsPredictionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics/predictions")
@Tag(name = "预测分析", description = "数据预测分析相关接口")
public class AnalyticsPredictionController {

    private final AnalyticsPredictionService predictionService;

    public AnalyticsPredictionController(AnalyticsPredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @GetMapping("/revenue")
    @Operation(summary = "收入预测", description = "预测未来收入趋势")
    public ApiResponse<PredictionDTO> predictRevenue(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "算法类型") @RequestParam(defaultValue = "exponential_smoothing") String algorithm) {

        PredictionDTO prediction = predictionService.predictRevenue(startDate, endDate, algorithm);
        return ApiResponse.success(prediction);
    }

    @GetMapping("/orders")
    @Operation(summary = "订单预测", description = "预测未来订单数量趋势")
    public ApiResponse<PredictionDTO> predictOrders(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "算法类型") @RequestParam(defaultValue = "moving_avg") String algorithm) {

        PredictionDTO prediction = predictionService.predictOrders(startDate, endDate, algorithm);
        return ApiResponse.success(prediction);
    }

    @GetMapping("/users")
    @Operation(summary = "用户增长预测", description = "预测用户增长趋势")
    public ApiResponse<PredictionDTO> predictUserGrowth(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "算法类型") @RequestParam(defaultValue = "linear_regression") String algorithm) {

        PredictionDTO prediction = predictionService.predictUserGrowth(startDate, endDate, algorithm);
        return ApiResponse.success(prediction);
    }

    @GetMapping("/inventory")
    @Operation(summary = "库存预测", description = "预测库存需求")
    public ApiResponse<PredictionDTO> predictInventory(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "商品ID") @RequestParam(required = false) Long productId,
            @Parameter(description = "算法类型") @RequestParam(defaultValue = "moving_avg") String algorithm) {

        PredictionDTO prediction = predictionService.predictInventory(startDate, endDate, productId, algorithm);
        return ApiResponse.success(prediction);
    }

    @GetMapping("/algorithms")
    @Operation(summary = "获取可用算法列表", description = "获取所有可用的预测算法")
    public ApiResponse<List<String>> getAvailableAlgorithms() {
        List<String> algorithms = predictionService.getAvailableAlgorithms();
        return ApiResponse.success(algorithms);
    }

    @GetMapping("/history")
    @Operation(summary = "获取预测历史", description = "获取历史预测结果")
    public ApiResponse<PredictionDTO> getPredictionHistory(
            @Parameter(description = "预测类型") @RequestParam String predictionType,
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        PredictionDTO prediction = predictionService.getPredictionHistory(predictionType, startDate, endDate);
        return ApiResponse.success(prediction);
    }

    @PostMapping("/train")
    @Operation(summary = "训练预测模型", description = "使用历史数据训练预测模型")
    public ApiResponse<Void> trainModel(
            @Parameter(description = "预测类型") @RequestParam String predictionType,
            @Parameter(description = "算法类型") @RequestParam String algorithm,
            @Parameter(description = "训练开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate trainingStartDate,
            @Parameter(description = "训练结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate trainingEndDate) {

        predictionService.trainModel(predictionType, algorithm, trainingStartDate, trainingEndDate);
        return ApiResponse.success(null);
    }

    @GetMapping("/accuracy")
    @Operation(summary = "计算预测准确度", description = "计算预测模型的准确度")
    public ApiResponse<BigDecimal> calculateAccuracy(
            @Parameter(description = "预测类型") @RequestParam String predictionType,
            @Parameter(description = "算法类型") @RequestParam String algorithm,
            @Parameter(description = "测试开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate testStartDate,
            @Parameter(description = "测试结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate testEndDate) {

        BigDecimal accuracy = predictionService.calculateAccuracy(predictionType, algorithm, testStartDate, testEndDate);
        return ApiResponse.success(accuracy);
    }
}
