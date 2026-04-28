package com.petshop.controller.api.risk;

import com.petshop.service.risk.RiskDashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.petshop.dto.response.ApiResponse;

import java.util.List;
import java.util.Map;

/**
 * 风控首页统计 Controller
 * 提供风控首页的数据统计、风险趋势分析、风险分布统计等 API
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/dashboard")
@Tag(name = "风控首页统计", description = "风控数据统计、趋势分析、分布统计 API")
@RequiredArgsConstructor
public class RiskDashboardController {

    private final RiskDashboardService riskDashboardService;

    /**
     * 获取风控首页统计概览
     */
    @GetMapping("/overview")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控首页统计概览", description = "获取风控首页的核心统计数据概览")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<Map<String, Object>> getOverview(
            @Parameter(description = "统计维度（天/周/月）", example = "day") @RequestParam(defaultValue = "day") String dimension) {
        
        try {
            Map<String, Object> overview = riskDashboardService.getOverview(dimension);
            return ApiResponse.success(overview);
        } catch (Exception e) {
            log.error("获取风控首页统计概览失败", e);
            return ApiResponse.error("获取统计概览失败：" + e.getMessage());
        }
    }

    /**
     * 获取风险趋势分析
     */
    @GetMapping("/trend")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风险趋势分析", description = "获取风险事件的趋势分析数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getRiskTrend(
            @Parameter(description = "开始时间", required = true) @RequestParam String startTime,
            @Parameter(description = "结束时间", required = true) @RequestParam String endTime,
            @Parameter(description = "时间粒度（day/week/month）", example = "day") @RequestParam(defaultValue = "day") String timeGranularity,
            @Parameter(description = "风险类型") @RequestParam(required = false) String riskType) {
        
        try {
            Map<String, Object> trend = riskDashboardService.getRiskTrend(startTime, endTime, timeGranularity, riskType);
            return ApiResponse.success(trend);
        } catch (Exception e) {
            log.error("获取风险趋势分析失败", e);
            return ApiResponse.error("获取风险趋势分析失败：" + e.getMessage());
        }
    }

    /**
     * 获取风险分布统计
     */
    @GetMapping("/distribution")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风险分布统计", description = "获取风险事件的分布统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getRiskDistribution(
            @Parameter(description = "统计维度（类型/等级/来源）", example = "type") @RequestParam(defaultValue = "type") String dimension,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> distribution = riskDashboardService.getRiskDistribution(dimension, startTime, endTime);
            return ApiResponse.success(distribution);
        } catch (Exception e) {
            log.error("获取风险分布统计失败", e);
            return ApiResponse.error("获取风险分布统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取待处理风险列表
     */
    @GetMapping("/pending-list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取待处理风险列表", description = "获取待处理的风险事件列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<List<Map<String, Object>>> getPendingRiskList(
            @Parameter(description = "数量限制", example = "10") @RequestParam(defaultValue = "10") Integer limit,
            @Parameter(description = "风险类型") @RequestParam(required = false) String riskType) {
        
        try {
            List<Map<String, Object>> pendingList = riskDashboardService.getPendingRiskList(limit, riskType);
            return ApiResponse.success(pendingList);
        } catch (Exception e) {
            log.error("获取待处理风险列表失败", e);
            return ApiResponse.error("获取待处理风险列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取交易风控统计
     */
    @GetMapping("/transaction-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取交易风控统计", description = "获取交易风控相关的详细统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getTransactionStats(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> stats = riskDashboardService.getTransactionStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取交易风控统计失败", e);
            return ApiResponse.error("获取交易风控统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取内容风控统计
     */
    @GetMapping("/content-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取内容风控统计", description = "获取内容风控相关的详细统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getContentStats(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> stats = riskDashboardService.getContentStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取内容风控统计失败", e);
            return ApiResponse.error("获取内容风控统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取资质风控统计
     */
    @GetMapping("/qualification-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取资质风控统计", description = "获取资质风控相关的详细统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getQualificationStats(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> stats = riskDashboardService.getQualificationStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取资质风控统计失败", e);
            return ApiResponse.error("获取资质风控统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取数据风控统计
     */
    @GetMapping("/data-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取数据风控统计", description = "获取数据风控相关的详细统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getDataStats(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> stats = riskDashboardService.getDataStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取数据风控统计失败", e);
            return ApiResponse.error("获取数据风控统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取安全风控统计
     */
    @GetMapping("/security-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取安全风控统计", description = "获取安全风控相关的详细统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getSecurityStats(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> stats = riskDashboardService.getSecurityStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取安全风控统计失败", e);
            return ApiResponse.error("获取安全风控统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取预警统计
     */
    @GetMapping("/warning-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警统计", description = "获取预警相关的详细统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getWarningStats(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> stats = riskDashboardService.getWarningStats(startTime, endTime);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取预警统计失败", e);
            return ApiResponse.error("获取预警统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取风险等级分布
     */
    @GetMapping("/level-distribution")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风险等级分布", description = "获取不同风险等级的事件分布")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getLevelDistribution(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> distribution = riskDashboardService.getLevelDistribution(startTime, endTime);
            return ApiResponse.success(distribution);
        } catch (Exception e) {
            log.error("获取风险等级分布失败", e);
            return ApiResponse.error("获取风险等级分布失败：" + e.getMessage());
        }
    }

    /**
     * 获取处理时效统计
     */
    @GetMapping("/handle-efficiency")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取处理时效统计", description = "获取风险事件处理时效统计")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getHandleEfficiency(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> efficiency = riskDashboardService.getHandleEfficiency(startTime, endTime);
            return ApiResponse.success(efficiency);
        } catch (Exception e) {
            log.error("获取处理时效统计失败", e);
            return ApiResponse.error("获取处理时效统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取 Top 风险来源统计
     */
    @GetMapping("/top-sources")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取 Top 风险来源统计", description = "获取风险来源排名统计")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<List<Map<String, Object>>> getTopSources(
            @Parameter(description = "数量限制", example = "10") @RequestParam(defaultValue = "10") Integer limit,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            List<Map<String, Object>> topSources = riskDashboardService.getTopSources(limit, startTime, endTime);
            return ApiResponse.success(topSources);
        } catch (Exception e) {
            log.error("获取 Top 风险来源统计失败", e);
            return ApiResponse.error("获取 Top 风险来源统计失败：" + e.getMessage());
        }
    }

    /**
     * 获取实时风险动态
     */
    @GetMapping("/realtime-activities")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取实时风险动态", description = "获取最近的风险事件动态")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<List<Map<String, Object>>> getRealtimeActivities(
            @Parameter(description = "数量限制", example = "20") @RequestParam(defaultValue = "20") Integer limit) {
        
        try {
            List<Map<String, Object>> activities = riskDashboardService.getRealtimeActivities(limit);
            return ApiResponse.success(activities);
        } catch (Exception e) {
            log.error("获取实时风险动态失败", e);
            return ApiResponse.error("获取实时风险动态失败：" + e.getMessage());
        }
    }
}
