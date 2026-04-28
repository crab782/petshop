package com.petshop.controller.api;

import com.petshop.dto.analytics.ChartDataDTO;
import com.petshop.dto.analytics.DashboardDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.analytics.AnalyticsChartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics/charts")
@Tag(name = "图表配置", description = "图表配置相关接口")
public class AnalyticsChartController {

    private final AnalyticsChartService chartService;

    public AnalyticsChartController(AnalyticsChartService chartService) {
        this.chartService = chartService;
    }

    @GetMapping("/{chartCode}")
    @Operation(summary = "获取图表数据", description = "根据图表编码获取图表数据")
    public ApiResponse<ChartDataDTO> getChartData(
            @Parameter(description = "图表编码") @PathVariable String chartCode,
            @Parameter(description = "查询参数") @RequestParam(required = false) Map<String, Object> params) {

        ChartDataDTO chartData = chartService.getChartData(chartCode, params);
        return ApiResponse.success(chartData);
    }

    @PostMapping("/batch")
    @Operation(summary = "批量获取图表数据", description = "批量获取多个图表的数据")
    public ApiResponse<List<ChartDataDTO>> getChartDatas(
            @RequestBody List<String> chartCodes,
            @Parameter(description = "查询参数") @RequestParam(required = false) Map<String, Object> params) {

        List<ChartDataDTO> chartDatas = chartService.getChartDatas(chartCodes, params);
        return ApiResponse.success(chartDatas);
    }

    @GetMapping("/dashboards")
    @Operation(summary = "获取仪表盘列表", description = "获取所有仪表盘配置列表")
    public ApiResponse<List<DashboardDTO>> getDashboards(
            @Parameter(description = "仪表盘类型") @RequestParam(required = false) String dashboardType) {

        List<DashboardDTO> dashboards = chartService.getDashboards(dashboardType);
        return ApiResponse.success(dashboards);
    }

    @GetMapping("/dashboards/{dashboardCode}")
    @Operation(summary = "获取仪表盘配置", description = "根据编码获取仪表盘详细配置")
    public ApiResponse<DashboardDTO> getDashboard(
            @Parameter(description = "仪表盘编码") @PathVariable String dashboardCode) {

        DashboardDTO dashboard = chartService.getDashboard(dashboardCode);
        return ApiResponse.success(dashboard);
    }

    @GetMapping("/dashboards/{id}/detail")
    @Operation(summary = "获取仪表盘详情", description = "根据ID获取仪表盘详细配置")
    public ApiResponse<DashboardDTO> getDashboardById(
            @Parameter(description = "仪表盘ID") @PathVariable Long id) {

        DashboardDTO dashboard = chartService.getDashboardById(id);
        return ApiResponse.success(dashboard);
    }

    @PostMapping("/dashboards")
    @Operation(summary = "创建仪表盘", description = "创建新的仪表盘配置")
    public ApiResponse<DashboardDTO> createDashboard(@RequestBody DashboardDTO dashboardDTO) {
        DashboardDTO dashboard = chartService.createDashboard(dashboardDTO);
        return ApiResponse.success(dashboard);
    }

    @PutMapping("/dashboards/{id}")
    @Operation(summary = "更新仪表盘", description = "更新仪表盘配置")
    public ApiResponse<DashboardDTO> updateDashboard(
            @Parameter(description = "仪表盘ID") @PathVariable Long id,
            @RequestBody DashboardDTO dashboardDTO) {

        DashboardDTO dashboard = chartService.updateDashboard(id, dashboardDTO);
        return ApiResponse.success(dashboard);
    }

    @DeleteMapping("/dashboards/{id}")
    @Operation(summary = "删除仪表盘", description = "删除仪表盘配置")
    public ApiResponse<Void> deleteDashboard(
            @Parameter(description = "仪表盘ID") @PathVariable Long id) {

        chartService.deleteDashboard(id);
        return ApiResponse.success(null);
    }

    @GetMapping("/dashboards/{dashboardCode}/data")
    @Operation(summary = "获取仪表盘图表数据", description = "获取仪表盘中所有图表的数据")
    public ApiResponse<List<ChartDataDTO>> getDashboardChartData(
            @Parameter(description = "仪表盘编码") @PathVariable String dashboardCode,
            @Parameter(description = "查询参数") @RequestParam(required = false) Map<String, Object> params) {

        List<ChartDataDTO> chartDatas = chartService.getDashboardChartData(dashboardCode, params);
        return ApiResponse.success(chartDatas);
    }

    @PostMapping("/cache/{chartCode}/refresh")
    @Operation(summary = "刷新图表缓存", description = "手动刷新图表缓存")
    public ApiResponse<Void> refreshChartCache(
            @Parameter(description = "图表编码") @PathVariable String chartCode) {

        chartService.refreshChartCache(chartCode);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/cache/{chartCode}")
    @Operation(summary = "清除图表缓存", description = "清除图表缓存数据")
    public ApiResponse<Void> clearChartCache(
            @Parameter(description = "图表编码") @PathVariable String chartCode) {

        chartService.clearChartCache(chartCode);
        return ApiResponse.success(null);
    }
}
