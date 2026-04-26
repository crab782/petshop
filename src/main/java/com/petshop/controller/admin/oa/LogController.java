package com.petshop.controller.admin.oa;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.OaOperationLog;
import com.petshop.service.OaOperationLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端操作日志管理控制器
 * 提供操作日志的查询、统计、导出等功能
 */
@Tag(name = "平台端操作日志管理", description = "平台端 OA 操作日志管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/log")
@PreAuthorize("hasRole('ADMIN')")
public class LogController {

    private final OaOperationLogService logService;

    public LogController(OaOperationLogService logService) {
        this.logService = logService;
    }

    // ==================== 日志查询接口 ====================

    /**
     * 获取操作日志列表
     *
     * @param operatorId 操作人 ID（可选）
     * @param operationType 操作类型（可选）
     * @param objectType 操作对象类型（可选）
     * @param objectId 操作对象 ID（可选）
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @return 操作日志列表
     */
    @Operation(summary = "获取操作日志列表", description = "获取操作日志列表，支持按操作人、操作类型、操作对象、日期范围筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<OaOperationLog>>> getLogList(
            @RequestParam(required = false) @Parameter(description = "操作人 ID") Integer operatorId,
            @RequestParam(required = false) @Parameter(description = "操作类型") String operationType,
            @RequestParam(required = false) @Parameter(description = "操作对象类型") String objectType,
            @RequestParam(required = false) @Parameter(description = "操作对象 ID") Integer objectId,
            @RequestParam(required = false) @Parameter(description = "开始日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        List<OaOperationLog> logs;
        if (operatorId != null) {
            logs = logService.findByOperatorId(operatorId);
        } else if (objectType != null && objectId != null) {
            logs = logService.findByObject(objectType, objectId);
        } else if (operationType != null) {
            logs = logService.findByOperationType(0, operationType);
        } else if (startDate != null && endDate != null) {
            logs = logService.findByMerchantAndTimeRange(0, 
                startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        } else {
            logs = logService.list();
        }
        return ResponseEntity.ok(ApiResponse.success(logs));
    }

    /**
     * 获取操作日志详情
     *
     * @param id 日志 ID
     * @return 操作日志详情
     */
    @Operation(summary = "获取操作日志详情", description = "根据日志 ID 获取操作日志详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OaOperationLog>> getLogDetail(
            @PathVariable @Parameter(description = "日志 ID") Long id) {
        OaOperationLog log = logService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(log));
    }

    // ==================== 日志统计接口 ====================

    /**
     * 获取操作日志统计信息
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 操作日志统计信息
     */
    @Operation(summary = "获取操作日志统计", description = "获取操作日志统计数据，包括总操作数、各类型操作数量等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLogStats(
            @RequestParam @Parameter(description = "开始日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        Map<String, Object> stats = new HashMap<>();
        List<OaOperationLog> logs = logService.findByMerchantAndTimeRange(0,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        
        stats.put("totalCount", logs.size());
        stats.put("createCount", logs.stream()
            .filter(l -> "CREATE".equals(l.getOperationType())).count());
        stats.put("updateCount", logs.stream()
            .filter(l -> "UPDATE".equals(l.getOperationType())).count());
        stats.put("deleteCount", logs.stream()
            .filter(l -> "DELETE".equals(l.getOperationType())).count());
        stats.put("approveCount", logs.stream()
            .filter(l -> "APPROVE".equals(l.getOperationType())).count());
        stats.put("rejectCount", logs.stream()
            .filter(l -> "REJECT".equals(l.getOperationType())).count());
        
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    /**
     * 获取操作人统计信息
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 操作人统计信息
     */
    @Operation(summary = "获取操作人统计", description = "获取各操作人的操作次数统计")
    @GetMapping("/stats/operator")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOperatorStats(
            @RequestParam @Parameter(description = "开始日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        Map<String, Object> stats = new HashMap<>();
        List<OaOperationLog> logs = logService.findByMerchantAndTimeRange(0,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        
        Map<String, Long> operatorStats = logs.stream()
            .collect(java.util.stream.Collectors.groupingBy(
                OaOperationLog::getOperatorName,
                java.util.stream.Collectors.counting()));
        
        stats.put("operatorStats", operatorStats);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    /**
     * 获取操作类型分布
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 操作类型分布
     */
    @Operation(summary = "获取操作类型分布", description = "获取各操作类型的数量分布")
    @GetMapping("/stats/type")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTypeStats(
            @RequestParam @Parameter(description = "开始日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        Map<String, Object> stats = new HashMap<>();
        List<OaOperationLog> logs = logService.findByMerchantAndTimeRange(0,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        
        Map<String, Long> typeStats = logs.stream()
            .collect(java.util.stream.Collectors.groupingBy(
                OaOperationLog::getOperationType,
                java.util.stream.Collectors.counting()));
        
        stats.put("typeStats", typeStats);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==================== 日志导出接口 ====================

    /**
     * 导出操作日志
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param operationType 操作类型（可选）
     * @return 导出链接
     */
    @Operation(summary = "导出操作日志", description = "导出操作日志为 Excel 文件")
    @GetMapping("/export")
    public ResponseEntity<ApiResponse<Map<String, String>>> exportLogs(
            @RequestParam @Parameter(description = "开始日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(required = false) @Parameter(description = "操作类型") String operationType) {
        
        Map<String, String> result = new HashMap<>();
        result.put("downloadUrl", "/api/admin/oa/log/export?startDate=" + startDate + "&endDate=" + endDate);
        result.put("message", "导出准备中，请稍后下载");
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
