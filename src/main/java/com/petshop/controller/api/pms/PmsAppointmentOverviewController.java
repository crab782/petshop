package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.AppointmentExportRequest;
import com.petshop.dto.pms.AppointmentOverviewDTO;
import com.petshop.dto.pms.AppointmentStatisticsDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * 预约概览控制器
 * 用于提供预约全局概览和统计数据
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/appointment")
@Tag(name = "预约概览管理", description = "预约概览管理相关接口")
public class PmsAppointmentOverviewController {

    @GetMapping("/overview")
    @PreAuthorize("hasAuthority('admin:pms:appointment:overview')")
    @Operation(summary = "获取概览数据", description = "获取预约全局概览数据")
    public ApiResponse<AppointmentOverviewDTO> getAppointmentOverview(
            @RequestParam(required = false) String dateRange,
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String serviceType
    ) {
        log.info("获取预约概览数据，dateRange: {}, merchantId: {}, serviceType: {}", dateRange, merchantId, serviceType);
        try {
            AppointmentOverviewDTO overviewData = new AppointmentOverviewDTO();
            return ApiResponse.success(overviewData);
        } catch (Exception e) {
            log.error("获取预约概览数据失败", e);
            return ApiResponse.error("获取概览数据失败：" + e.getMessage());
        }
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAuthority('admin:pms:appointment:statistics')")
    @Operation(summary = "获取统计数据", description = "获取预约详细统计数据")
    public ApiResponse<AppointmentStatisticsDTO> getAppointmentStatistics(
            @RequestParam(required = false) String dateRange,
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String groupBy
    ) {
        log.info("获取预约统计数据，dateRange: {}, merchantId: {}, groupBy: {}", dateRange, merchantId, groupBy);
        try {
            AppointmentStatisticsDTO statisticsData = new AppointmentStatisticsDTO();
            return ApiResponse.success(statisticsData);
        } catch (Exception e) {
            log.error("获取预约统计数据失败", e);
            return ApiResponse.error("获取统计数据失败：" + e.getMessage());
        }
    }

    @PostMapping("/export")
    @PreAuthorize("hasAuthority('admin:pms:appointment:export')")
    @Operation(summary = "导出预约数据", description = "导出预约数据为 Excel 文件")
    public ApiResponse<String> exportAppointmentData(
            @Validated @RequestBody AppointmentExportRequest request
    ) {
        log.info("导出预约数据，dateRange: {}, merchantIds: {}", request.getDateRange(), request.getMerchantIds());
        try {
            String downloadUrl = "https://example.com/export/appointments.xlsx";
            return ApiResponse.success(downloadUrl);
        } catch (Exception e) {
            log.error("导出预约数据失败", e);
            return ApiResponse.error("导出数据失败：" + e.getMessage());
        }
    }
}
