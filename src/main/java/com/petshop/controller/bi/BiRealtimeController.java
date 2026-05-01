package com.petshop.controller.bi;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.service.bi.BiRealtimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/bi/realtime")
@Tag(name = "BI 实时数据", description = "BI 实时数据监控接口")
@RequiredArgsConstructor
@SecurityRequirement(name = "Authorization")
public class BiRealtimeController {

    private final BiRealtimeService biRealtimeService;

    @GetMapping("/metrics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取所有实时指标", description = "获取所有实时业务指标数据，包括 GMV、订单数、活跃商家数、用户留存率等")
    public ApiResponse<RealtimeMetricsDTO> getAllMetrics() {
        log.info("Request to get all realtime metrics");
        
        long startTime = System.currentTimeMillis();
        try {
            RealtimeMetricsDTO metrics = new RealtimeMetricsDTO();
            
            BigDecimal gmv = biRealtimeService.getRealtimeGmv(null, null);
            metrics.setGmv(gmv);
            
            Map<String, Object> ordersData = biRealtimeService.getRealtimeOrderStats(null, null);
            if (ordersData != null) {
                metrics.setOrderCount((Integer) ordersData.getOrDefault("totalOrders", 0));
                metrics.setNewOrderCount((Integer) ordersData.getOrDefault("newOrders", 0));
            }
            
            Map<String, Object> merchantsData = biRealtimeService.getActiveMerchants(null);
            if (merchantsData != null) {
                metrics.setActiveMerchants((Integer) merchantsData.getOrDefault("activeMerchantCount", 0));
            }
            
            Map<String, Object> retentionData = biRealtimeService.getUserRetention(null, null);
            if (retentionData != null) {
                metrics.setUserRetention((BigDecimal) retentionData.getOrDefault("nextDayRetentionRate", BigDecimal.ZERO));
                metrics.setNewUserCount((Integer) retentionData.getOrDefault("todayNewUsers", 0));
            }
            
            metrics.setTimestamp(System.currentTimeMillis());
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get all realtime metrics success, response time: {}ms", responseTime);
            
            return ApiResponse.success(metrics);
        } catch (Exception e) {
            log.error("Error getting all realtime metrics", e);
            return ApiResponse.error("获取实时指标失败：" + e.getMessage());
        }
    }

    @GetMapping("/gmv")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取实时 GMV", description = "获取实时交易总额数据，支持按日期范围查询")
    public ApiResponse<Map<String, Object>> getRealtimeGMV(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endDate) {
        
        log.info("Request to get realtime GMV, startDate: {}, endDate: {}", startDate, endDate);
        
        long startTime = System.currentTimeMillis();
        try {
            if (startDate == null) {
                startDate = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
            }
            if (endDate == null) {
                endDate = LocalDateTime.now();
            }
            
            BigDecimal gmv = biRealtimeService.getRealtimeGmv(
                startDate != null ? startDate.toString() : null, 
                endDate != null ? endDate.toString() : null
            );
            
            Map<String, Object> result = new HashMap<>();
            result.put("gmv", gmv);
            result.put("startDate", startDate);
            result.put("endDate", endDate);
            result.put("timestamp", LocalDateTime.now());
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get realtime GMV success, gmv: {}, response time: {}ms", gmv, responseTime);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("Error getting realtime GMV", e);
            return ApiResponse.error("获取实时 GMV 失败：" + e.getMessage());
        }
    }

    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取实时订单", description = "获取实时订单数据，包括订单总数、各状态订单数等")
    public ApiResponse<List<Map<String, Object>>> getRealtimeOrders(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endDate) {
        
        log.info("Request to get realtime orders, startDate: {}, endDate: {}", startDate, endDate);
        
        long startTime = System.currentTimeMillis();
        try {
            if (startDate == null) {
                startDate = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
            }
            if (endDate == null) {
                endDate = LocalDateTime.now();
            }
            
            List<Map<String, Object>> orders = biRealtimeService.getRealtimeOrders(
                startDate.toString(), 
                endDate.toString()
            );
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get realtime orders success, count: {}, response time: {}ms", 
                orders != null ? orders.size() : 0, responseTime);
            
            return ApiResponse.success(orders);
        } catch (Exception e) {
            log.error("Error getting realtime orders", e);
            return ApiResponse.error("获取实时订单失败：" + e.getMessage());
        }
    }

    @GetMapping("/merchants")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取活跃商家", description = "获取活跃商家数量和列表数据")
    public ApiResponse<Map<String, Object>> getActiveMerchants(
            @Parameter(description = "日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String date) {
        
        log.info("Request to get active merchants, date: {}", date);
        
        long startTime = System.currentTimeMillis();
        try {
            if (date == null || date.isEmpty()) {
                date = LocalDateTime.now().toLocalDate().toString();
            }
            
            Map<String, Object> merchants = biRealtimeService.getActiveMerchants(date);
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get active merchants success, count: {}, response time: {}ms", 
                merchants != null ? merchants.get("activeMerchantCount") : 0, responseTime);
            
            return ApiResponse.success(merchants);
        } catch (Exception e) {
            log.error("Error getting active merchants", e);
            return ApiResponse.error("获取活跃商家失败：" + e.getMessage());
        }
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取用户留存", description = "获取用户留存率数据，支持按日期范围查询")
    public ApiResponse<Map<String, Object>> getUserRetention(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd HH:mm:ss")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endDate) {
        
        log.info("Request to get user retention, startDate: {}, endDate: {}", startDate, endDate);
        
        long startTime = System.currentTimeMillis();
        try {
            if (startDate == null) {
                startDate = LocalDateTime.now().minusDays(30).withHour(0).withMinute(0).withSecond(0);
            }
            if (endDate == null) {
                endDate = LocalDateTime.now();
            }
            
            Map<String, Object> retention = biRealtimeService.getUserRetention(
                startDate.toString(), 
                endDate.toString()
            );
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get user retention success, response time: {}ms", responseTime);
            
            return ApiResponse.success(retention);
        } catch (Exception e) {
            log.error("Error getting user retention", e);
            return ApiResponse.error("获取用户留存失败：" + e.getMessage());
        }
    }

    @GetMapping("/cache/refresh")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "刷新缓存", description = "手动刷新实时数据缓存")
    public ApiResponse<String> refreshCache() {
        log.info("Request to refresh realtime cache");
        
        try {
            biRealtimeService.refreshCache();
            log.info("Refresh realtime cache success");
            return ApiResponse.success("缓存刷新成功");
        } catch (Exception e) {
            log.error("Error refreshing cache", e);
            return ApiResponse.error("刷新缓存失败：" + e.getMessage());
        }
    }
}
