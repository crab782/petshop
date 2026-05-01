package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.service.audit.AuditOperationLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 操作日志审计 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/operation-log")
@Tag(name = "操作日志审计", description = "操作日志查询和管理")
@PreAuthorize("hasRole('ADMIN')")
public class AuditOperationLogController {

    @Autowired
    private AuditOperationLogService auditOperationLogService;

    @GetMapping("/page")
    @Operation(summary = "分页查询操作日志")
    public ApiResponse<PageResult<AuditOperationLogDTO>> pageQuery(AuditOperationLogQuery query) {
        List<AuditOperationLogDTO> list = auditOperationLogService.pageQuery(query);
        Long total = auditOperationLogService.countQuery(query);
        PageResult<AuditOperationLogDTO> pageResult = PageResult.<AuditOperationLogDTO>builder()
                .list(list)
                .total(total)
                .build();
        return ApiResponse.success(pageResult);
    }

    @GetMapping("/stats")
    @Operation(summary = "获取统计信息")
    public ApiResponse<AuditOperationLogStatsDTO> getStats(AuditOperationLogQuery query) {
        AuditOperationLogStatsDTO stats = auditOperationLogService.getStats(query);
        return ApiResponse.success(stats);
    }

    @GetMapping("/export")
    @Operation(summary = "导出操作日志")
    public ApiResponse<List<AuditOperationLogDTO>> exportList(AuditOperationLogQuery query) {
        List<AuditOperationLogDTO> list = auditOperationLogService.exportList(query);
        return ApiResponse.success(list);
    }
}
