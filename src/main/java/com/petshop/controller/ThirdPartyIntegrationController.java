package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.DeviceDataRequest;
import com.petshop.dto.LogisticsOrderRequest;
import com.petshop.dto.LogisticsTrackingResponse;
import com.petshop.service.ThirdPartyIntegrationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/integration")
@RequiredArgsConstructor
@Tag(name = "第三方服务集成", description = "第三方服务集成接口，包括物流、SaaS和硬件设备")
public class ThirdPartyIntegrationController {

    private final ThirdPartyIntegrationService thirdPartyIntegrationService;

    @PostMapping("/logistics/order")
    @Operation(summary = "创建物流订单", description = "向第三方物流服务商创建物流订单")
    public ApiResponse<Map<String, Object>> createLogisticsOrder(
            @Valid @RequestBody LogisticsOrderRequest request) {
        try {
            Map<String, Object> result = thirdPartyIntegrationService.createLogisticsOrder(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("创建物流订单失败: {}", e.getMessage(), e);
            return ApiResponse.error(500, "创建物流订单失败: " + e.getMessage());
        }
    }

    @GetMapping("/logistics/tracking/{orderNo}")
    @Operation(summary = "获取物流追踪", description = "根据订单号获取物流追踪信息")
    public ApiResponse<LogisticsTrackingResponse> getLogisticsTracking(
            @Parameter(description = "订单号") @PathVariable String orderNo) {
        try {
            LogisticsTrackingResponse response = thirdPartyIntegrationService.getLogisticsTracking(orderNo);
            return ApiResponse.success(response);
        } catch (Exception e) {
            log.error("获取物流追踪失败: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取物流追踪失败: " + e.getMessage());
        }
    }

    @PostMapping("/saas/sync/{integrationId}")
    @Operation(summary = "同步SaaS数据", description = "触发SaaS服务数据同步")
    public ApiResponse<Map<String, Object>> syncSaaSData(
            @Parameter(description = "集成配置ID") @PathVariable Long integrationId) {
        try {
            Map<String, Object> result = thirdPartyIntegrationService.syncSaaSData(integrationId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("同步SaaS数据失败: {}", e.getMessage(), e);
            return ApiResponse.error(500, "同步SaaS数据失败: " + e.getMessage());
        }
    }

    @PostMapping("/device/data")
    @Operation(summary = "接收设备数据", description = "接收硬件设备上报的数据")
    public ApiResponse<Map<String, Object>> receiveDeviceData(
            @Valid @RequestBody DeviceDataRequest request) {
        try {
            Map<String, Object> result = thirdPartyIntegrationService.receiveDeviceData(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("接收设备数据失败: {}", e.getMessage(), e);
            return ApiResponse.error(500, "接收设备数据失败: " + e.getMessage());
        }
    }

    @GetMapping("/device/{deviceId}/status")
    @Operation(summary = "获取设备状态", description = "获取硬件设备的当前状态")
    public ApiResponse<Map<String, Object>> getDeviceStatus(
            @Parameter(description = "设备ID") @PathVariable Long deviceId) {
        try {
            Map<String, Object> result = thirdPartyIntegrationService.getDeviceStatus(deviceId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取设备状态失败: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取设备状态失败: " + e.getMessage());
        }
    }
}
