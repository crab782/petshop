package com.petshop.controller.bi;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.BiReportDTO;
import com.petshop.dto.ReportShareConfig;
import com.petshop.entity.BiReport;
import com.petshop.entity.BiReportTemplate;
import com.petshop.service.bi.BiReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "BI 报表管理", description = "BI 报表生成和管理接口")
@RestController
@RequestMapping("/api/admin/bi/reports")
public class BiReportController {

    private final BiReportService biReportService;

    public BiReportController(BiReportService biReportService) {
        this.biReportService = biReportService;
    }

    @Operation(summary = "获取报表列表", description = "分页获取报表列表，支持筛选")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<com.baomidou.mybatisplus.core.metadata.IPage<BiReport>> getReports(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int current,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "报表类型") @RequestParam(required = false) String reportType,
            @Parameter(description = "业务域") @RequestParam(required = false) String businessDomain,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword) {

        Page<BiReport> page = new Page<>(current, size);
        com.baomidou.mybatisplus.core.metadata.IPage<BiReport> result = biReportService.getReports(page, reportType, businessDomain, keyword);
        return ApiResponse.success(result);
    }

    @Operation(summary = "获取报表详情", description = "根据 ID 获取报表详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiReport> getReportById(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id) {
        BiReport report = biReportService.getReportById(id);
        return ApiResponse.success(report);
    }

    @Operation(summary = "创建报表", description = "创建新的 BI 报表")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiReport> createReport(
            @Parameter(description = "报表信息", required = true) @RequestBody BiReportDTO reportDTO) {
        BiReport report = biReportService.createReport(reportDTO);
        return ApiResponse.success(report);
    }

    @Operation(summary = "更新报表", description = "更新现有报表信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiReport> updateReport(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id,
            @Parameter(description = "报表信息", required = true) @RequestBody BiReportDTO reportDTO) {
        BiReport report = biReportService.updateReport(id, reportDTO);
        return ApiResponse.success(report);
    }

    @Operation(summary = "删除报表", description = "根据 ID 删除报表")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteReport(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id) {
        biReportService.deleteReport(id);
        return ApiResponse.success(null);
    }

    @Operation(summary = "获取报表模板", description = "获取可用的报表模板列表")
    @GetMapping("/templates")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BiReportTemplate>> getReportTemplates(
            @Parameter(description = "模板类型") @RequestParam(required = false) String templateType) {
        List<BiReportTemplate> templates = biReportService.getReportTemplates(templateType);
        return ApiResponse.success(templates);
    }

    @Operation(summary = "导出报表为 Excel", description = "将报表数据导出为 Excel 文件")
    @GetMapping("/{id}/export/excel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ByteArrayResource> exportToExcel(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id) throws IOException {
        byte[] data = biReportService.exportReportToExcel(id);
        BiReport report = biReportService.getById(id);

        return createDownloadResponse(data, report.getReportName() + ".xlsx", MediaType.APPLICATION_OCTET_STREAM);
    }

    @Operation(summary = "导出报表为 PDF", description = "将报表数据导出为 PDF 文件")
    @GetMapping("/{id}/export/pdf")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ByteArrayResource> exportToPdf(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id) throws IOException {
        byte[] data = biReportService.exportReportToPdf(id);
        BiReport report = biReportService.getById(id);

        return createDownloadResponse(data, report.getReportName() + ".pdf", MediaType.APPLICATION_PDF);
    }

    @Operation(summary = "导出报表为 CSV", description = "将报表数据导出为 CSV 文件")
    @GetMapping("/{id}/export/csv")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ByteArrayResource> exportToCsv(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id) throws IOException {
        byte[] data = biReportService.exportReportToCsv(id);
        BiReport report = biReportService.getById(id);

        return createDownloadResponse(data, report.getReportName() + ".csv", MediaType.TEXT_PLAIN);
    }

    @Operation(summary = "分享报表", description = "生成报表分享链接")
    @PostMapping("/{id}/share")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, String>> shareReport(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id,
            @Parameter(description = "分享配置", required = true) @RequestBody ReportShareConfig shareConfig) {
        String shareToken = biReportService.shareReport(id, shareConfig);

        Map<String, String> result = new HashMap<>();
        result.put("shareToken", shareToken);
        result.put("shareUrl", "/api/admin/bi/reports/shared/" + id + "?token=" + shareToken);

        return ApiResponse.success(result);
    }

    @Operation(summary = "获取定时报表任务", description = "获取所有定时生成的报表任务")
    @GetMapping("/scheduled")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> getScheduledReports() {
        List<Map<String, Object>> scheduledTasks = getScheduledTasksFromService();
        return ApiResponse.success(scheduledTasks);
    }

    @Operation(summary = "设置定时生成报表", description = "为报表设置定时生成任务")
    @PostMapping("/{id}/schedule")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> scheduleReport(
            @Parameter(description = "报表 ID", required = true) @PathVariable Long id,
            @Parameter(description = "Cron 表达式", required = true) @RequestParam String cronExpression) {
        biReportService.scheduleReportGeneration(id, cronExpression);
        return ApiResponse.success(null);
    }

    private ResponseEntity<ByteArrayResource> createDownloadResponse(byte[] data, String filename, MediaType mediaType) {
        ByteArrayResource resource = new ByteArrayResource(data);

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + URLEncoder.encode(filename, StandardCharsets.UTF_8) + "\"")
                .contentLength(data.length)
                .body(resource);
    }

    private List<Map<String, Object>> getScheduledTasksFromService() {
        // TODO: 从 ScheduledTaskService 获取定时任务列表
        return new ArrayList<>();
    }
}
