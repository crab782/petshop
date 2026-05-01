package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.ProjectExportRequest;
import com.petshop.dto.pms.ProjectReportDTO;
import com.petshop.dto.pms.ProjectStatisticsDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * 项目统计控制器
 * 用于提供运营项目的统计和报告
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/projects")
@Tag(name = "项目统计管理", description = "项目统计管理相关接口")
public class PmsProjectStatisticsController {

    @GetMapping("/statistics")
    @PreAuthorize("hasAuthority('admin:pms:project:statistics')")
    @Operation(summary = "获取效果统计", description = "获取运营项目效果统计数据")
    public ApiResponse<ProjectStatisticsDTO> getProjectStatistics(
            @RequestParam(required = false) String dateRange,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status
    ) {
        log.info("获取项目效果统计，dateRange: {}, type: {}, status: {}", dateRange, type, status);
        try {
            ProjectStatisticsDTO statisticsData = new ProjectStatisticsDTO();
            return ApiResponse.success(statisticsData);
        } catch (Exception e) {
            log.error("获取项目效果统计失败", e);
            return ApiResponse.error("获取效果统计失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}/report")
    @PreAuthorize("hasAuthority('admin:pms:project:report')")
    @Operation(summary = "获取项目报告", description = "获取指定项目的详细报告")
    public ApiResponse<ProjectReportDTO> getProjectReport(
            @Parameter(description = "项目 ID") @PathVariable Long id
    ) {
        log.info("获取项目报告，id: {}", id);
        try {
            ProjectReportDTO reportData = new ProjectReportDTO();
            return ApiResponse.success(reportData);
        } catch (Exception e) {
            log.error("获取项目报告失败，id: {}", id, e);
            return ApiResponse.error("获取项目报告失败：" + e.getMessage());
        }
    }

    @PostMapping("/export")
    @PreAuthorize("hasAuthority('admin:pms:project:export')")
    @Operation(summary = "导出报表", description = "导出项目报表为 Excel 文件")
    public ApiResponse<String> exportProjectReport(
            @Validated @RequestBody ProjectExportRequest request
    ) {
        log.info("导出项目报表，projectId: {}, format: {}, scope: {}", request.getProjectId(), request.getFormat(), request.getScope());
        try {
            String downloadUrl = "https://example.com/export/projects.xlsx";
            return ApiResponse.success(downloadUrl);
        } catch (Exception e) {
            log.error("导出项目报表失败", e);
            return ApiResponse.error("导出报表失败：" + e.getMessage());
        }
    }
}
