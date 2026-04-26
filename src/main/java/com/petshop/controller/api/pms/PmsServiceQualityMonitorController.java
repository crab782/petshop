package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.QualityAlertDTO;
import com.petshop.dto.pms.QualityMonitorDTO;
import com.petshop.dto.pms.QualityTrendDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 服务质量监控控制器
 * 用于监控和分析服务质量数据
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/service/quality")
@Tag(name = "服务质量监控", description = "服务质量监控相关接口")
public class PmsServiceQualityMonitorController {

    @GetMapping("/monitor")
    @PreAuthorize("hasAuthority('admin:pms:service:quality:monitor')")
    @Operation(summary = "获取监控数据", description = "获取服务质量实时监控数据")
    public ApiResponse<QualityMonitorDTO> getQualityMonitor(
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String serviceType
    ) {
        log.info("获取服务质量监控数据，merchantId: {}, serviceType: {}", merchantId, serviceType);
        try {
            QualityMonitorDTO monitorData = new QualityMonitorDTO();
            return ApiResponse.success(monitorData);
        } catch (Exception e) {
            log.error("获取服务质量监控数据失败", e);
            return ApiResponse.error("获取监控数据失败：" + e.getMessage());
        }
    }

    @GetMapping("/trend")
    @PreAuthorize("hasAuthority('admin:pms:service:quality:trend')")
    @Operation(summary = "获取趋势分析", description = "获取服务质量趋势分析数据")
    public ApiResponse<QualityTrendDTO> getQualityTrend(
            @RequestParam(required = false) Long merchantId,
            @Parameter(description = "时间范围：7d/30d/90d") @RequestParam(defaultValue = "30d") String dateRange
    ) {
        log.info("获取服务质量趋势分析，merchantId: {}, dateRange: {}", merchantId, dateRange);
        try {
            QualityTrendDTO trendData = new QualityTrendDTO();
            return ApiResponse.success(trendData);
        } catch (Exception e) {
            log.error("获取服务质量趋势分析失败", e);
            return ApiResponse.error("获取趋势分析失败：" + e.getMessage());
        }
    }

    @GetMapping("/alerts")
    @PreAuthorize("hasAuthority('admin:pms:service:quality:alerts')")
    @Operation(summary = "获取预警列表", description = "获取服务质量预警信息")
    public ApiResponse<List<QualityAlertDTO>> getQualityAlerts(
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取服务质量预警列表，level: {}, status: {}, page: {}, size: {}", level, status, page, size);
        try {
            List<QualityAlertDTO> alertList = List.of();
            return ApiResponse.success(alertList);
        } catch (Exception e) {
            log.error("获取服务质量预警列表失败", e);
            return ApiResponse.error("获取预警列表失败：" + e.getMessage());
        }
    }
}
