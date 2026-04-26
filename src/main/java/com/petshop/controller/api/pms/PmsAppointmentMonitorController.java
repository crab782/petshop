package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.AppointmentMonitorDTO;
import com.petshop.dto.pms.AppointmentRateDTO;
import com.petshop.dto.pms.AppointmentTrendDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 预约监控控制器
 * 用于实时监控和分析预约数据
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/appointment/monitor")
@Tag(name = "预约监控管理", description = "预约监控管理相关接口")
public class PmsAppointmentMonitorController {

    @GetMapping("/realtime")
    @PreAuthorize("hasAuthority('admin:pms:appointment:monitor:realtime')")
    @Operation(summary = "获取实时监控", description = "获取预约实时监控数据")
    public ApiResponse<AppointmentMonitorDTO> getRealtimeMonitor(
            @RequestParam(required = false) Long merchantId
    ) {
        log.info("获取预约实时监控数据，merchantId: {}", merchantId);
        try {
            AppointmentMonitorDTO monitorData = new AppointmentMonitorDTO();
            return ApiResponse.success(monitorData);
        } catch (Exception e) {
            log.error("获取预约实时监控数据失败", e);
            return ApiResponse.error("获取实时监控失败：" + e.getMessage());
        }
    }

    @GetMapping("/trend")
    @PreAuthorize("hasAuthority('admin:pms:appointment:monitor:trend')")
    @Operation(summary = "获取趋势分析", description = "获取预约趋势分析数据")
    public ApiResponse<AppointmentTrendDTO> getTrendAnalysis(
            @RequestParam(required = false) Long merchantId,
            @Parameter(description = "时间范围：7d/30d/90d") @RequestParam(defaultValue = "30d") String dateRange,
            @Parameter(description = "分析维度：day/week/month") @RequestParam(defaultValue = "day") String dimension
    ) {
        log.info("获取预约趋势分析，merchantId: {}, dateRange: {}, dimension: {}", merchantId, dateRange, dimension);
        try {
            AppointmentTrendDTO trendData = new AppointmentTrendDTO();
            return ApiResponse.success(trendData);
        } catch (Exception e) {
            log.error("获取预约趋势分析失败", e);
            return ApiResponse.error("获取趋势分析失败：" + e.getMessage());
        }
    }

    @GetMapping("/rates")
    @PreAuthorize("hasAuthority('admin:pms:appointment:monitor:rates')")
    @Operation(summary = "获取完成率/取消率", description = "获取预约完成率和取消率统计")
    public ApiResponse<AppointmentRateDTO> getAppointmentRates(
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String dateRange,
            @RequestParam(required = false) String serviceType
    ) {
        log.info("获取预约完成率/取消率，merchantId: {}, dateRange: {}, serviceType: {}", merchantId, dateRange, serviceType);
        try {
            AppointmentRateDTO rateData = new AppointmentRateDTO();
            return ApiResponse.success(rateData);
        } catch (Exception e) {
            log.error("获取预约完成率/取消率失败", e);
            return ApiResponse.error("获取完成率/取消率失败：" + e.getMessage());
        }
    }
}
