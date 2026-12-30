package com.petshop.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.exception.ExceptionAuditLog;
import com.petshop.service.ExceptionAuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 异常审计日志控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/exception/audit-log")
@Tag(name = "异常审计日志", description = "异常处理审计日志相关接口")
public class ExceptionAuditLogController {
    
    @Autowired
    private ExceptionAuditLogService auditLogService;
    
    /**
     * 查询审计日志列表
     */
    @GetMapping("/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "查询审计日志列表")
    public ApiResponse<PageResult<ExceptionAuditLog>> list(
            @Parameter(description = "异常 ID") @RequestParam(required = false) Long exceptionId,
            @Parameter(description = "操作类型") @RequestParam(required = false) String operation,
            @Parameter(description = "操作结果") @RequestParam(required = false) String result,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "20") Integer pageSize
    ) {
        log.info("查询审计日志列表");
        int safePageNum = pageNum == null || pageNum < 1 ? 1 : pageNum;
        int safePageSize = pageSize == null || pageSize < 1 ? 20 : Math.min(pageSize, 100);

        LambdaQueryWrapper<ExceptionAuditLog> wrapper = new LambdaQueryWrapper<>();
        if (exceptionId != null) {
            wrapper.eq(ExceptionAuditLog::getExceptionId, exceptionId);
        }
        if (StringUtils.hasText(operation)) {
            wrapper.eq(ExceptionAuditLog::getAuditOperation, operation.trim().toUpperCase());
        }
        if (StringUtils.hasText(result)) {
            wrapper.eq(ExceptionAuditLog::getOperationResult, result.trim().toUpperCase());
        }
        if (startTime != null) {
            wrapper.ge(ExceptionAuditLog::getOperationTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(ExceptionAuditLog::getOperationTime, endTime);
        }
        wrapper.orderByDesc(ExceptionAuditLog::getOperationTime).orderByDesc(ExceptionAuditLog::getId);

        Page<ExceptionAuditLog> page = auditLogService.page(new Page<>(safePageNum, safePageSize), wrapper);
        PageResult<ExceptionAuditLog> pageResult = PageResult.<ExceptionAuditLog>builder()
                .list(page.getRecords())
                .total(page.getTotal())
                .pageNum(safePageNum)
                .pageSize(safePageSize)
                .pages((int) page.getPages())
                .current(page.getCurrent())
                .size(page.getSize())
                .build();
        return ApiResponse.success(pageResult);
    }
    
    /**
     * 获取审计日志详情
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取审计日志详情")
    public ApiResponse<ExceptionAuditLog> getDetail(@PathVariable Long id) {
        log.info("获取审计日志详情：id={}", id);
        
        ExceptionAuditLog log = auditLogService.getById(id);
        return ApiResponse.success(log);
    }
    
    /**
     * 查询敏感操作日志
     */
    @GetMapping("/sensitive")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "查询敏感操作日志")
    public ApiResponse<List<ExceptionAuditLog>> getSensitiveLogs(
            @Parameter(description = "开始时间") @RequestParam(required = false) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) LocalDateTime endTime
    ) {
        log.info("查询敏感操作日志");
        
        LocalDateTime start = startTime != null ? startTime : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endTime != null ? endTime : LocalDateTime.now();
        
        List<ExceptionAuditLog> list = auditLogService.getSensitiveLogs(start, end);
        return ApiResponse.success(list);
    }
    
    /**
     * 查询高风险操作日志
     */
    @GetMapping("/high-risk")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "查询高风险操作日志")
    public ApiResponse<List<ExceptionAuditLog>> getHighRiskLogs(
            @Parameter(description = "开始时间") @RequestParam(required = false) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) LocalDateTime endTime
    ) {
        log.info("查询高风险操作日志");
        
        LocalDateTime start = startTime != null ? startTime : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endTime != null ? endTime : LocalDateTime.now();
        
        List<ExceptionAuditLog> list = auditLogService.getHighRiskLogs(start, end);
        return ApiResponse.success(list);
    }
    
    /**
     * 获取统计信息
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取统计信息")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "操作类型") @RequestParam(required = false) String operation,
            @Parameter(description = "开始时间") @RequestParam(required = false) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) LocalDateTime endTime
    ) {
        log.info("获取审计统计信息");
        
        LocalDateTime start = startTime != null ? startTime : LocalDateTime.now().minusDays(30);
        LocalDateTime end = endTime != null ? endTime : LocalDateTime.now();
        
        Map<String, Object> stats = auditLogService.getOperationStatistics(operation, start, end);
        return ApiResponse.success(stats);
    }
    
    /**
     * 导出审计日志
     */
    @PostMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "导出审计日志")
    public ApiResponse<byte[]> export(
            @Parameter(description = "日志 ID 列表") @RequestBody List<Long> ids,
            @Parameter(description = "导出格式") @RequestParam(defaultValue = "xlsx") String format
    ) {
        log.info("导出审计日志：format={}", format);
        
        byte[] data = auditLogService.exportAuditLogs(ids, format);
        return ApiResponse.success(data);
    }
}
