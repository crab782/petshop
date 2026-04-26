package com.petshop.controller.api;

import com.petshop.dto.response.ApiResponse;
import com.petshop.integration.logistics.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/logistics")
@RequiredArgsConstructor
@Tag(name = "物流管理", description = "第三方物流集成接口")
public class LogisticsController {

    private final LogisticsService logisticsService;

    @GetMapping("/providers")
    @Operation(summary = "获取可用物流服务商列表")
    public ApiResponse<List<Map<String, Object>>> getAvailableProviders() {
        List<String> providers = logisticsService.getAvailableProviders();
        List<Map<String, Object>> result = providers.stream()
                .map(code -> {
                    LogisticsAdapter adapter = logisticsService.getAdapter(code);
                    return Map.<String, Object>of(
                            "code", code,
                            "name", adapter.getProviderName()
                    );
                })
                .collect(Collectors.toList());
        return ApiResponse.success(result);
    }

    @PostMapping("/{providerCode}/order")
    @Operation(summary = "创建物流订单")
    public ApiResponse<LogisticsResult.CreateOrderResult> createOrder(
            @PathVariable String providerCode,
            @RequestBody LogisticsRequest.CreateOrder request) {
        LogisticsResult.CreateOrderResult result = logisticsService.createOrder(providerCode, request);
        return ApiResponse.success(result);
    }

    @GetMapping("/{providerCode}/order/{trackingNumber}")
    @Operation(summary = "查询物流订单")
    public ApiResponse<LogisticsResult.QueryResult> queryOrder(
            @PathVariable String providerCode,
            @PathVariable String trackingNumber) {
        LogisticsResult.QueryResult result = logisticsService.queryOrder(providerCode, trackingNumber);
        return ApiResponse.success(result);
    }

    @PostMapping("/{providerCode}/tracking/subscribe")
    @Operation(summary = "订阅物流跟踪")
    public ApiResponse<LogisticsResult.SubscribeResult> subscribeTracking(
            @PathVariable String providerCode,
            @RequestBody LogisticsRequest.Subscribe request) {
        LogisticsResult.SubscribeResult result = logisticsService.subscribeTracking(providerCode, request);
        return ApiResponse.success(result);
    }

    @PostMapping("/{providerCode}/label")
    @Operation(summary = "生成电子面单")
    public ApiResponse<LogisticsResult.LabelResult> generateLabel(
            @PathVariable String providerCode,
            @RequestBody LogisticsRequest.Label request) {
        LogisticsResult.LabelResult result = logisticsService.generateLabel(providerCode, request);
        return ApiResponse.success(result);
    }

    @DeleteMapping("/{providerCode}/order/{trackingNumber}")
    @Operation(summary = "取消物流订单")
    public ApiResponse<LogisticsResult.CancelResult> cancelOrder(
            @PathVariable String providerCode,
            @PathVariable String trackingNumber) {
        LogisticsResult.CancelResult result = logisticsService.cancelOrder(providerCode, trackingNumber);
        return ApiResponse.success(result);
    }

    @GetMapping("/{providerCode}/tracking/{trackingNumber}")
    @Operation(summary = "获取物流轨迹")
    public ApiResponse<List<LogisticsResult.TrackInfo>> getTrackingInfo(
            @PathVariable String providerCode,
            @PathVariable String trackingNumber) {
        List<LogisticsResult.TrackInfo> result = logisticsService.getTrackingInfo(providerCode, trackingNumber);
        return ApiResponse.success(result);
    }

    @GetMapping("/health")
    @Operation(summary = "物流服务健康检查")
    public ApiResponse<List<LogisticsResult.HealthCheckResult>> healthCheck() {
        List<LogisticsResult.HealthCheckResult> results = logisticsService.healthCheckAll();
        return ApiResponse.success(results);
    }

    @PostMapping("/callback/{providerCode}")
    @Operation(summary = "物流跟踪回调接口")
    public ApiResponse<Void> trackingCallback(
            @PathVariable String providerCode,
            @RequestBody Map<String, Object> callbackData) {
        return ApiResponse.success(null);
    }
}
