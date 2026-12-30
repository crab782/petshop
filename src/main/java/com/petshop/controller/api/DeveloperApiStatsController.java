package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.ApiStatsDTO;
import com.petshop.service.api.ApiGatewayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 开发者端：API 调用统计控制器
 */
@RestController
@RequestMapping("/api/v1/developer/api-stats")
@RequiredArgsConstructor
@Tag(name = "开发者端-API 统计", description = "开发者 API 调用统计接口")
public class DeveloperApiStatsController {

    private final ApiGatewayService apiGatewayService;

    @GetMapping("/app/{appId}")
    @Operation(summary = "获取应用统计", description = "获取指定应用的 API 调用统计")
    public ResponseEntity<ApiResponse<ApiStatsDTO>> getStats(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer appId,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        ApiStatsDTO dto = buildStats(appId, startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    private ApiStatsDTO buildStats(Integer appId, String startTime, String endTime) {
        Object stats = apiGatewayService.getApiAccessStats(appId, startTime, endTime);

        ApiStatsDTO dto = new ApiStatsDTO();
        dto.setAppId(appId);
        dto.setStartTime(startTime);
        dto.setEndTime(endTime);

        if (stats instanceof java.util.Map) {
            java.util.Map<?, ?> map = (java.util.Map<?, ?>) stats;
            dto.setTotalCalls(map.get("totalRequests") != null ? ((Number) map.get("totalRequests")).longValue() : 0L);
            dto.setSuccessCalls(map.get("successRequests") != null ? ((Number) map.get("successRequests")).longValue() : 0L);
            dto.setFailedCalls(map.get("failedRequests") != null ? ((Number) map.get("failedRequests")).longValue() : 0L);
            dto.setAvgResponseTime(map.get("avgResponseTime") != null ? ((Number) map.get("avgResponseTime")).longValue() : 0L);
            Object trend = map.get("callTrend");
            if (trend != null) {
                try {
                    dto.setCallTrend(new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(trend));
                } catch (Exception ignored) {
                    dto.setCallTrend(null);
                }
            }
        }

        if (dto.getTotalCalls() > 0) {
            dto.setSuccessRate((double) dto.getSuccessCalls() / dto.getTotalCalls() * 100);
        } else {
            dto.setSuccessRate(0.0);
        }
        return dto;
    }

    @GetMapping("/app/{appId}/daily")
    @Operation(summary = "获取日统计", description = "获取指定应用的每日调用统计")
    public ResponseEntity<ApiResponse<ApiStatsDTO>> getDailyStats(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer appId,
            @Parameter(description = "日期") @RequestParam String date) {
        
        ApiStatsDTO dto = buildStats(appId, date + " 00:00:00", date + " 23:59:59");
        return ResponseEntity.ok(ApiResponse.success(dto));
    }
}
