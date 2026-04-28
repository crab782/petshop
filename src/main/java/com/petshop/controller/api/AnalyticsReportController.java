package com.petshop.controller.api;

import com.petshop.dto.analytics.ReportConfigDTO;
import com.petshop.dto.analytics.ReportDataDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.analytics.AnalyticsReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics/reports")
@Tag(name = "报表管理", description = "报表配置和数据导出相关接口")
public class AnalyticsReportController {

    private final AnalyticsReportService reportService;

    public AnalyticsReportController(AnalyticsReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    @Operation(summary = "获取报表配置列表", description = "获取所有报表配置列表")
    public ApiResponse<List<ReportConfigDTO>> getReportConfigs(
            @Parameter(description = "报表类型") @RequestParam(required = false) String reportType,
            @Parameter(description = "业务域") @RequestParam(required = false) String businessDomain) {

        List<ReportConfigDTO> configs = reportService.getReportConfigs(reportType, businessDomain);
        return ApiResponse.success(configs);
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取报表配置详情", description = "根据ID获取报表配置详情")
    public ApiResponse<ReportConfigDTO> getReportConfig(
            @Parameter(description = "报表ID") @PathVariable Long id) {

        ReportConfigDTO config = reportService.getReportConfig(id);
        return ApiResponse.success(config);
    }

    @PostMapping
    @Operation(summary = "创建报表配置", description = "创建新的报表配置")
    public ApiResponse<ReportConfigDTO> createReportConfig(@RequestBody ReportConfigDTO configDTO) {
        ReportConfigDTO config = reportService.createReportConfig(configDTO);
        return ApiResponse.success(config);
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新报表配置", description = "更新报表配置")
    public ApiResponse<ReportConfigDTO> updateReportConfig(
            @Parameter(description = "报表ID") @PathVariable Long id,
            @RequestBody ReportConfigDTO configDTO) {

        ReportConfigDTO config = reportService.updateReportConfig(id, configDTO);
        return ApiResponse.success(config);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除报表配置", description = "删除报表配置")
    public ApiResponse<Void> deleteReportConfig(
            @Parameter(description = "报表ID") @PathVariable Long id) {

        reportService.deleteReportConfig(id);
        return ApiResponse.success(null);
    }

    @PostMapping("/{id}/generate")
    @Operation(summary = "生成报表数据", description = "根据报表配置生成报表数据")
    public ApiResponse<ReportDataDTO> generateReport(
            @Parameter(description = "报表ID") @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> params) {

        if (params == null) {
            params = Map.of();
        }

        ReportDataDTO reportData = reportService.generateReport(id, params);
        return ApiResponse.success(reportData);
    }

    @PostMapping("/custom/generate")
    @Operation(summary = "生成自定义报表", description = "根据自定义配置生成报表数据")
    public ApiResponse<ReportDataDTO> generateCustomReport(
            @RequestBody ReportConfigDTO configDTO,
            @RequestParam(required = false) Map<String, Object> params) {

        if (params == null) {
            params = Map.of();
        }

        ReportDataDTO reportData = reportService.generateCustomReport(configDTO, params);
        return ApiResponse.success(reportData);
    }

    @GetMapping("/{id}/export/excel")
    @Operation(summary = "导出报表为Excel", description = "将报表数据导出为Excel文件")
    public ResponseEntity<byte[]> exportReportToExcel(
            @Parameter(description = "报表ID") @PathVariable Long id,
            @Parameter(description = "查询参数") @RequestParam(required = false) Map<String, Object> params) throws IOException {

        if (params == null) {
            params = Map.of();
        }

        byte[] data = reportService.exportReportToExcel(id, params);

        String fileName = "report_" + id + "_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(data);
    }

    @GetMapping("/{id}/export/pdf")
    @Operation(summary = "导出报表为PDF", description = "将报表数据导出为PDF文件")
    public ResponseEntity<byte[]> exportReportToPdf(
            @Parameter(description = "报表ID") @PathVariable Long id,
            @Parameter(description = "查询参数") @RequestParam(required = false) Map<String, Object> params) throws IOException {

        if (params == null) {
            params = Map.of();
        }

        byte[] data = reportService.exportReportToPdf(id, params);

        String fileName = "report_" + id + "_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }

    @GetMapping("/{id}/export/csv")
    @Operation(summary = "导出报表为CSV", description = "将报表数据导出为CSV文件")
    public ResponseEntity<byte[]> exportReportToCsv(
            @Parameter(description = "报表ID") @PathVariable Long id,
            @Parameter(description = "查询参数") @RequestParam(required = false) Map<String, Object> params) throws IOException {

        if (params == null) {
            params = Map.of();
        }

        byte[] data = reportService.exportReportToCsv(id, params);

        String fileName = "report_" + id + "_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(data);
    }

    @PostMapping("/export/excel")
    @Operation(summary = "导出自定义数据为Excel", description = "将自定义数据导出为Excel文件")
    public ResponseEntity<byte[]> exportDataToExcel(
            @RequestBody ExportRequest request) throws IOException {

        byte[] data = reportService.exportDataToExcel(request.getData(), request.getHeaders(), request.getFileName());

        String fileName = request.getFileName() != null ? request.getFileName() : "export_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(data);
    }

    @PostMapping("/export/pdf")
    @Operation(summary = "导出自定义数据为PDF", description = "将自定义数据导出为PDF文件")
    public ResponseEntity<byte[]> exportDataToPdf(
            @RequestBody ExportPdfRequest request) throws IOException {

        byte[] data = reportService.exportDataToPdf(request.getData(), request.getHeaders(), request.getTitle());

        String fileName = request.getTitle() != null ? request.getTitle() : "export_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".pdf";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }

    @PostMapping("/export/csv")
    @Operation(summary = "导出自定义数据为CSV", description = "将自定义数据导出为CSV文件")
    public ResponseEntity<byte[]> exportDataToCsv(
            @RequestBody ExportRequest request) throws IOException {

        byte[] data = reportService.exportDataToCsv(request.getData(), request.getHeaders());

        String fileName = request.getFileName() != null ? request.getFileName() : "export_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + URLEncoder.encode(fileName, StandardCharsets.UTF_8) + "\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(data);
    }

    @PostMapping("/{id}/schedule")
    @Operation(summary = "设置报表定时任务", description = "为报表设置定时生成任务")
    public ApiResponse<Void> scheduleReport(
            @Parameter(description = "报表ID") @PathVariable Long id,
            @Parameter(description = "Cron表达式") @RequestParam String cronExpression) {

        reportService.scheduleReport(id, cronExpression);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{id}/schedule")
    @Operation(summary = "取消报表定时任务", description = "取消报表的定时生成任务")
    public ApiResponse<Void> cancelSchedule(
            @Parameter(description = "报表ID") @PathVariable Long id) {

        reportService.cancelSchedule(id);
        return ApiResponse.success(null);
    }

    public static class ExportRequest {
        private List<Map<String, Object>> data;
        private List<String> headers;
        private String fileName;

        public List<Map<String, Object>> getData() { return data; }
        public void setData(List<Map<String, Object>> data) { this.data = data; }
        public List<String> getHeaders() { return headers; }
        public void setHeaders(List<String> headers) { this.headers = headers; }
        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }
    }

    public static class ExportPdfRequest {
        private List<Map<String, Object>> data;
        private List<String> headers;
        private String title;

        public List<Map<String, Object>> getData() { return data; }
        public void setData(List<Map<String, Object>> data) { this.data = data; }
        public List<String> getHeaders() { return headers; }
        public void setHeaders(List<String> headers) { this.headers = headers; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
    }
}
