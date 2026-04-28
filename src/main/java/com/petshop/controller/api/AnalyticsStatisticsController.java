package com.petshop.controller.api;

import com.petshop.dto.analytics.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.analytics.AnalyticsStatisticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/analytics")
@Tag(name = "数据分析统计", description = "数据分析统计相关接口")
public class AnalyticsStatisticsController {

    private final AnalyticsStatisticsService statisticsService;

    public AnalyticsStatisticsController(AnalyticsStatisticsService statisticsService) {
        this.statisticsService = statisticsService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "获取仪表盘统计数据", description = "获取数据大屏核心统计指标")
    public ApiResponse<DashboardStatsDTO> getDashboardStats(
            @Parameter(description = "开始日期") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        if (startDate == null) {
            startDate = LocalDate.now().minusDays(30);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        DashboardStatsDTO stats = statisticsService.getDashboardStats(startDate, endDate);
        return ApiResponse.success(stats);
    }

    @GetMapping("/realtime")
    @Operation(summary = "获取实时指标", description = "获取实时更新的业务指标")
    public ApiResponse<DashboardStatsDTO.RealtimeMetrics> getRealtimeMetrics() {
        DashboardStatsDTO.RealtimeMetrics metrics = statisticsService.getRealtimeMetrics();
        return ApiResponse.success(metrics);
    }

    @GetMapping("/business")
    @Operation(summary = "获取业务统计数据", description = "获取业务运营数据统计")
    public ApiResponse<BusinessStatsDTO> getBusinessStats(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "指标类型") @RequestParam(required = false) String metricType,
            @Parameter(description = "店铺ID") @RequestParam(required = false) Long shopId) {

        BusinessStatsDTO stats = statisticsService.getBusinessStats(startDate, endDate, metricType, shopId);
        return ApiResponse.success(stats);
    }

    @GetMapping("/user")
    @Operation(summary = "获取用户分析数据", description = "获取用户行为分析数据")
    public ApiResponse<UserAnalysisDTO> getUserAnalysis(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        UserAnalysisDTO analysis = statisticsService.getUserAnalysis(startDate, endDate);
        return ApiResponse.success(analysis);
    }

    @GetMapping("/service")
    @Operation(summary = "获取服务分析数据", description = "获取服务数据分析")
    public ApiResponse<ServiceAnalysisDTO> getServiceAnalysis(
            @Parameter(description = "开始日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @Parameter(description = "店铺ID") @RequestParam(required = false) Long shopId,
            @Parameter(description = "分类ID") @RequestParam(required = false) Long categoryId) {

        ServiceAnalysisDTO analysis = statisticsService.getServiceAnalysis(startDate, endDate, shopId, categoryId);
        return ApiResponse.success(analysis);
    }

    @PostMapping("/refresh/daily")
    @Operation(summary = "刷新每日统计", description = "手动触发每日统计数据聚合")
    public ApiResponse<Void> refreshDailyStats(
            @Parameter(description = "日期") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        statisticsService.refreshDailyStats(date);
        return ApiResponse.success(null);
    }

    @PostMapping("/refresh/hourly")
    @Operation(summary = "刷新每小时统计", description = "手动触发每小时统计数据聚合")
    public ApiResponse<Void> refreshHourlyStats() {
        statisticsService.refreshHourlyStats();
        return ApiResponse.success(null);
    }
}
