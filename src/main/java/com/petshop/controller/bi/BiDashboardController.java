package com.petshop.controller.bi;

import com.petshop.exception.GlobalExceptionHandler;
import com.petshop.service.bi.BiDashboardService;
import com.petshop.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/bi/dashboard")
@Tag(name = "BI Dashboard", description = "BI 仪表板数据接口")
public class BiDashboardController {

    @Autowired
    private BiDashboardService biDashboardService;

    @GetMapping("/overview")
    @Operation(summary = "获取概览数据", description = "获取 BI 仪表板的概览数据，包括总用户数、总收入、总订单数等关键指标")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview(
            @Parameter(description = "是否刷新缓存", example = "false") 
            @RequestParam(defaultValue = "false") boolean refresh) {
        
        log.info("Request to get overview data, refresh: {}", refresh);
        
        try {
            Map<String, Object> overviewData = biDashboardService.getOverviewData();
            return ResponseEntity.ok(ApiResponse.success(overviewData));
        } catch (Exception e) {
            log.error("Error getting overview data", e);
            return ResponseEntity.ok(ApiResponse.error("获取概览数据失败：" + e.getMessage()));
        }
    }

    @GetMapping("/trends")
    @Operation(summary = "获取趋势数据", description = "获取 BI 仪表板的趋势数据，支持按日期范围和指标类型查询")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTrends(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd") 
            @RequestParam(required = false) String startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd") 
            @RequestParam(required = false) String endDate,
            
            @Parameter(description = "指标类型：revenue(收入), orders(订单), users(用户), appointments(预约)", 
                      example = "revenue") 
            @RequestParam(defaultValue = "revenue") String metricType) {
        
        log.info("Request to get trend data: {}, {} - {}", metricType, startDate, endDate);
        
        try {
            Map<String, Object> trendData = biDashboardService.getTrendData(startDate, endDate, metricType);
            return ResponseEntity.ok(ApiResponse.success(trendData));
        } catch (Exception e) {
            log.error("Error getting trend data", e);
            return ResponseEntity.ok(ApiResponse.error("获取趋势数据失败：" + e.getMessage()));
        }
    }

    @GetMapping("/rankings")
    @Operation(summary = "获取排行榜数据", description = "获取 BI 仪表板的排行榜数据，支持多种排行类型")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRankings(
            @Parameter(description = "排行类型：shops(商家), products(商品), services(服务), users(用户)", 
                      example = "shops") 
            @RequestParam(defaultValue = "shops") String rankingType,
            
            @Parameter(description = "返回数量限制", example = "10") 
            @RequestParam(defaultValue = "10") Integer limit) {
        
        log.info("Request to get ranking data: {}, limit: {}", rankingType, limit);
        
        try {
            Map<String, Object> rankingData = biDashboardService.getRankingData(rankingType, limit);
            return ResponseEntity.ok(ApiResponse.success(rankingData));
        } catch (Exception e) {
            log.error("Error getting ranking data", e);
            return ResponseEntity.ok(ApiResponse.error("获取排行榜数据失败：" + e.getMessage()));
        }
    }

    @GetMapping("/alerts")
    @Operation(summary = "获取告警数据", description = "获取 BI 仪表板的告警信息，包括库存不足、待处理订单、差评等")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAlerts(
            @Parameter(description = "返回数量限制", example = "20") 
            @RequestParam(defaultValue = "20") Integer limit) {
        
        log.info("Request to get alert data, limit: {}", limit);
        
        try {
            Map<String, Object> alertData = biDashboardService.getAlertData(limit);
            return ResponseEntity.ok(ApiResponse.success(alertData));
        } catch (Exception e) {
            log.error("Error getting alert data", e);
            return ResponseEntity.ok(ApiResponse.error("获取告警数据失败：" + e.getMessage()));
        }
    }

    @GetMapping("/realtime")
    @Operation(summary = "获取实时数据", description = "获取 BI 仪表板的实时数据，包括在线用户、活跃订单等")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRealtime() {
        
        log.info("Request to get realtime data");
        
        try {
            Map<String, Object> realtimeData = biDashboardService.getRealtimeData();
            return ResponseEntity.ok(ApiResponse.success(realtimeData));
        } catch (Exception e) {
            log.error("Error getting realtime data", e);
            return ResponseEntity.ok(ApiResponse.error("获取实时数据失败：" + e.getMessage()));
        }
    }
}
