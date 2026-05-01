package com.petshop.controller.api;

import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.bi.BiRealtimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * BI 实时数据接口
 */
@Tag(name = "BI 实时数据管理", description = "BI 决策支持 - 实时数据接口")
@RestController
@RequestMapping("/api/admin/bi/realtime")
@RequiredArgsConstructor
public class BiRealtimeController {

    private final BiRealtimeService biRealtimeService;

    @Operation(summary = "获取实时指标", description = "获取所有实时指标数据，包括 GMV、订单数、活跃商家数等")
    @GetMapping("/metrics")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<RealtimeMetricsDTO> getAllMetrics() {
        RealtimeMetricsDTO metrics = biRealtimeService.getAllMetrics();
        return ApiResponse.success(metrics);
    }

    @Operation(summary = "获取实时 GMV", description = "获取指定时间段内的实时 GMV 数据")
    @GetMapping("/gmv")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getRealtimeGmv(
            @Parameter(description = "开始日期 (yyyy-MM-dd HH:mm:ss)") 
            @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd HH:mm:ss)") 
            @RequestParam(required = false) String endDate) {
        BigDecimal gmv = biRealtimeService.getRealtimeGmv(startDate, endDate);
        Map<String, Object> gmvData = new HashMap<>();
        gmvData.put("gmv", gmv);
        return ApiResponse.success(gmvData);
    }

    @Operation(summary = "获取实时订单", description = "获取指定时间段内的实时订单数据")
    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> getRealtimeOrders(
            @Parameter(description = "开始日期 (yyyy-MM-dd HH:mm:ss)") 
            @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd HH:mm:ss)") 
            @RequestParam(required = false) String endDate) {
        List<Map<String, Object>> orders = biRealtimeService.getRealtimeOrders(startDate, endDate);
        return ApiResponse.success(orders);
    }

    @Operation(summary = "获取活跃商户", description = "获取指定日期的活跃商户数")
    @GetMapping("/merchants")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getActiveMerchants(
            @Parameter(description = "日期 (yyyy-MM-dd)") 
            @RequestParam(required = false) String date) {
        Map<String, Object> merchantData = biRealtimeService.getActiveMerchants(date);
        return ApiResponse.success(merchantData);
    }

    @Operation(summary = "获取用户留存", description = "获取指定时间段内的用户留存率数据")
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getUserRetention(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") 
            @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") 
            @RequestParam(required = false) String endDate) {
        Map<String, Object> retentionData = biRealtimeService.getUserRetention(startDate, endDate);
        return ApiResponse.success(retentionData);
    }

    @Operation(summary = "刷新缓存", description = "刷新实时数据缓存")
    @PostMapping("/cache/refresh")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> refreshCache() {
        biRealtimeService.refreshCache();
        return ApiResponse.success("缓存刷新成功", null);
    }
}
