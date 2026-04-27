package com.petshop.controller.bi;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import com.petshop.service.bi.BiRegionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/bi/regions")
@Tag(name = "BI 区域分析", description = "BI 区域数据统计与分析接口")
@RequiredArgsConstructor
@SecurityRequirement(name = "Authorization")
public class BiRegionController {

    private final BiRegionService biRegionService;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取区域统计数据", description = "获取各区域的统计数据，支持按区域层级和指标类型筛选")
    public ApiResponse<List<RegionStatsDTO>> getRegionStats(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String endDate,
            
            @Parameter(description = "区域层级：province/city/district", example = "province")
            @RequestParam(defaultValue = "province") String regionLevel) {
        
        log.info("Request to get region stats, startDate: {}, endDate: {}, regionLevel: {}", 
            startDate, endDate, regionLevel);
        
        long startTime = System.currentTimeMillis();
        try {
            if (startDate == null || startDate.isEmpty()) {
                startDate = LocalDate.now().withDayOfMonth(1).toString();
            }
            if (endDate == null || endDate.isEmpty()) {
                endDate = LocalDate.now().toString();
            }
            
            List<RegionStatsDTO> stats = biRegionService.getRegionStats(startDate, endDate, regionLevel);
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get region stats success, count: {}, response time: {}ms", 
                stats != null ? stats.size() : 0, responseTime);
            
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("Error getting region stats", e);
            return ApiResponse.error("获取区域统计数据失败：" + e.getMessage());
        }
    }

    @GetMapping("/anomalies")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取区域异常", description = "获取区域异常数据，如销售激增等异常情况")
    public ApiResponse<List<RegionAnomalyDTO>> getRegionAnomalies(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String endDate,
            
            @Parameter(description = "区域代码 (可选)")
            @RequestParam(required = false) String regionCode,
            
            @Parameter(description = "是否已处理 (可选)")
            @RequestParam(required = false) Boolean isHandled) {
        
        log.info("Request to get region anomalies, startDate: {}, endDate: {}, regionCode: {}, isHandled: {}", 
            startDate, endDate, regionCode, isHandled);
        
        long startTime = System.currentTimeMillis();
        try {
            if (startDate == null || startDate.isEmpty()) {
                startDate = LocalDate.now().minusDays(7).toString();
            }
            if (endDate == null || endDate.isEmpty()) {
                endDate = LocalDate.now().toString();
            }
            
            List<RegionAnomalyDTO> anomalies = biRegionService.getRegionAnomalies(
                startDate, endDate, regionCode, isHandled);
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get region anomalies success, count: {}, response time: {}ms", 
                anomalies != null ? anomalies.size() : 0, responseTime);
            
            return ApiResponse.success(anomalies);
        } catch (Exception e) {
            log.error("Error getting region anomalies", e);
            return ApiResponse.error("获取区域异常数据失败：" + e.getMessage());
        }
    }

    @PostMapping("/drill-down")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "区域下钻查询", description = "对指定区域进行下钻查询，获取详细数据")
    public ApiResponse<Map<String, Object>> getRegionDrillDown(
            @RequestBody RegionDrillDownDTO drillDownDTO) {
        
        log.info("Request to get region drill-down, drillDownDTO: {}", drillDownDTO);
        
        long startTime = System.currentTimeMillis();
        try {
            if (drillDownDTO.getRegionCode() == null || drillDownDTO.getRegionCode().isEmpty()) {
                return ApiResponse.error("区域代码不能为空");
            }
            
            Map<String, Object> result = biRegionService.getRegionDrillDown(drillDownDTO);
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get region drill-down success, response time: {}ms", responseTime);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("Error getting region drill-down", e);
            return ApiResponse.error("区域下钻查询失败：" + e.getMessage());
        }
    }

    @GetMapping("/heatmap")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取热力图数据", description = "获取区域热力图数据，支持多种指标类型")
    public ApiResponse<List<RegionHeatmapDTO>> getHeatmapData(
            @Parameter(description = "日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String date,
            
            @Parameter(description = "指标类型：gmv/order/user/merchant", example = "gmv")
            @RequestParam(defaultValue = "gmv") String metricType,
            
            @Parameter(description = "区域层级：province/city/district", example = "province")
            @RequestParam(defaultValue = "province") String regionLevel) {
        
        log.info("Request to get heatmap data, date: {}, metricType: {}, regionLevel: {}", 
            date, metricType, regionLevel);
        
        long startTime = System.currentTimeMillis();
        try {
            if (date == null || date.isEmpty()) {
                date = LocalDate.now().toString();
            }
            
            List<RegionHeatmapDTO> heatmapData = biRegionService.getHeatmapData(date, metricType, regionLevel);
            
            long responseTime = System.currentTimeMillis() - startTime;
            log.info("Get heatmap data success, count: {}, response time: {}ms", 
                heatmapData != null ? heatmapData.size() : 0, responseTime);
            
            return ApiResponse.success(heatmapData);
        } catch (Exception e) {
            log.error("Error getting heatmap data", e);
            return ApiResponse.error("获取热力图数据失败：" + e.getMessage());
        }
    }

    @PostMapping("/anomalies/detect")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "检测区域异常", description = "手动触发区域异常检测")
    public ApiResponse<Map<String, Object>> detectRegionAnomalies(
            @Parameter(description = "检测日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String date) {
        
        log.info("Request to detect region anomalies, date: {}", date);
        
        try {
            if (date == null || date.isEmpty()) {
                date = LocalDate.now().toString();
            }
            
            biRegionService.detectRegionAnomalies(date);
            
            Map<String, Object> result = new HashMap<>();
            result.put("message", "区域异常检测已完成");
            result.put("detectDate", date);
            result.put("timestamp", LocalDateTime.now());
            
            log.info("Detect region anomalies success");
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("Error detecting region anomalies", e);
            return ApiResponse.error("区域异常检测失败：" + e.getMessage());
        }
    }

    @PostMapping("/cache/refresh")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "刷新区域缓存", description = "手动刷新区域数据缓存")
    public ApiResponse<String> refreshRegionCache() {
        log.info("Request to refresh region cache");
        
        try {
            biRegionService.refreshRegionCache();
            log.info("Refresh region cache success");
            return ApiResponse.success("区域缓存刷新成功");
        } catch (Exception e) {
            log.error("Error refreshing region cache", e);
            return ApiResponse.error("刷新区域缓存失败：" + e.getMessage());
        }
    }
}
