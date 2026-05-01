package com.petshop.controller.api.risk;

import com.petshop.dto.risk.RiskDashboardStatsDTO;
import com.petshop.dto.risk.RiskTrendDTO;
import com.petshop.dto.risk.RiskQueryRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.service.risk.RiskDashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.petshop.dto.response.ApiResponse;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/risk/dashboard")
@Tag(name = "风控首页统计", description = "风控数据统计、趋势分析、分布统计 API")
@RequiredArgsConstructor
public class RiskDashboardController {

    private final RiskDashboardService riskDashboardService;

    @GetMapping("/overview")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控首页统计概览", description = "获取风控首页的核心统计数据概览")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<RiskDashboardStatsDTO> getOverview() {
        try {
            RiskDashboardStatsDTO stats = riskDashboardService.getDashboardStats();
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取风控首页统计概览失败", e);
            return ApiResponse.error("获取统计概览失败：" + e.getMessage());
        }
    }

    @GetMapping("/trend")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风险趋势分析", description = "获取风险事件的趋势分析数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<List<RiskTrendDTO>> getRiskTrend(
            @Parameter(description = "开始时间", required = true) 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
            @Parameter(description = "结束时间", required = true) 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime,
            @Parameter(description = "风险类型") @RequestParam(required = false) String type) {
        
        try {
            List<RiskTrendDTO> trend = riskDashboardService.getRiskTrend(startTime, endTime, type);
            return ApiResponse.success(trend);
        } catch (Exception e) {
            log.error("获取风险趋势分析失败", e);
            return ApiResponse.error("获取风险趋势分析失败：" + e.getMessage());
        }
    }

    @GetMapping("/distribution")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风险分布统计", description = "获取风险事件的分布统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Integer>> getRiskDistribution() {
        try {
            Map<String, Integer> distribution = riskDashboardService.getRiskDistribution();
            return ApiResponse.success(distribution);
        } catch (Exception e) {
            log.error("获取风险分布统计失败", e);
            return ApiResponse.error("获取风险分布统计失败：" + e.getMessage());
        }
    }

    @GetMapping("/type-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风险类型统计", description = "获取不同风险类型的统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Integer>> getRiskTypeStats() {
        try {
            Map<String, Integer> stats = riskDashboardService.getRiskTypeStats();
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取风险类型统计失败", e);
            return ApiResponse.error("获取风险类型统计失败：" + e.getMessage());
        }
    }

    @GetMapping("/high-risk-events")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取高风险事件列表", description = "获取高风险事件分页列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<Object>> getHighRiskEvents(RiskQueryRequest request) {
        try {
            PageResult<Object> result = riskDashboardService.getHighRiskEvents(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取高风险事件列表失败", e);
            return ApiResponse.error("获取高风险事件列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/realtime-warnings")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取实时风险预警", description = "获取实时风险预警列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<List<Object>> getRealTimeWarnings() {
        try {
            List<Object> warnings = riskDashboardService.getRealTimeWarnings();
            return ApiResponse.success(warnings);
        } catch (Exception e) {
            log.error("获取实时风险预警失败", e);
            return ApiResponse.error("获取实时风险预警失败：" + e.getMessage());
        }
    }

    @GetMapping("/rule-execution-stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控规则执行统计", description = "获取风控规则执行统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Integer>> getRuleExecutionStats() {
        try {
            Map<String, Integer> stats = riskDashboardService.getRuleExecutionStats();
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("获取风控规则执行统计失败", e);
            return ApiResponse.error("获取风控规则执行统计失败：" + e.getMessage());
        }
    }
}
