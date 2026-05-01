package com.petshop.controller.api;

import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.bi.BiRegionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * BI 地域数据接口
 */
@Tag(name = "BI 地域分析管理", description = "BI 决策支持 - 地域数据接口")
@RestController
@RequestMapping("/api/admin/bi/regions")
@RequiredArgsConstructor
public class BiRegionController {

    private final BiRegionService biRegionService;

    @Operation(summary = "获取地域统计数据", description = "获取指定时间段和区域层级的统计数据")
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<RegionStatsDTO>> getRegionStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate,
            @Parameter(description = "区域层级 (province/city/district)", example = "province") 
            @RequestParam(defaultValue = "province") String regionLevel) {
        List<RegionStatsDTO> stats = biRegionService.getRegionStats(startDate, endDate, regionLevel);
        return ApiResponse.success(stats);
    }

    @Operation(summary = "获取地域异常", description = "获取地域异常数据，支持筛选")
    @GetMapping("/anomalies")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<RegionAnomalyDTO>> getRegionAnomalies(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate,
            @Parameter(description = "区域代码") @RequestParam(required = false) String regionCode,
            @Parameter(description = "是否已处理") @RequestParam(required = false) Boolean isHandled) {
        List<RegionAnomalyDTO> anomalies = biRegionService.getRegionAnomalies(startDate, endDate, regionCode, isHandled);
        return ApiResponse.success(anomalies);
    }

    @Operation(summary = "地域下钻查询", description = "根据指定区域进行下钻查询，获取下级区域数据")
    @PostMapping("/drill-down")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getRegionDrillDown(
            @Parameter(description = "地域下钻参数", required = true) 
            @RequestBody RegionDrillDownDTO drillDownDTO) {
        Map<String, Object> result = biRegionService.getRegionDrillDown(drillDownDTO);
        return ApiResponse.success(result);
    }

    @Operation(summary = "获取热力图数据", description = "获取指定指标的热力图数据")
    @GetMapping("/heatmap")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<RegionHeatmapDTO>> getHeatmapData(
            @Parameter(description = "日期 (yyyy-MM-dd)") @RequestParam(required = false) String date,
            @Parameter(description = "指标类型 (gmv/order/user/merchant)", example = "gmv") 
            @RequestParam(defaultValue = "gmv") String metricType,
            @Parameter(description = "区域层级 (province/city/district)", example = "province") 
            @RequestParam(defaultValue = "province") String regionLevel) {
        List<RegionHeatmapDTO> heatmapData = biRegionService.getHeatmapData(date, metricType, regionLevel);
        return ApiResponse.success(heatmapData);
    }

    @Operation(summary = "检测区域异常", description = "检测指定日期的区域异常情况")
    @PostMapping("/detect-anomalies")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> detectRegionAnomalies(
            @Parameter(description = "检测日期 (yyyy-MM-dd)", required = true) 
            @RequestParam String date) {
        biRegionService.detectRegionAnomalies(date);
        return ApiResponse.success("区域异常检测完成", null);
    }

    @Operation(summary = "刷新区域缓存", description = "刷新区域数据缓存")
    @PostMapping("/cache/refresh")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> refreshRegionCache() {
        biRegionService.refreshRegionCache();
        return ApiResponse.success("区域缓存刷新成功", null);
    }
}
