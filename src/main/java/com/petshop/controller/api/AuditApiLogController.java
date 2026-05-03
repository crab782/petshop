package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.service.audit.AuditApiLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * API 审计日志 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/api-log")
@Tag(name = "API 审计日志", description = "API 审计日志查询和管理")
@PreAuthorize("hasRole('ADMIN')")
public class AuditApiLogController {

    @Autowired
    private AuditApiLogService auditApiLogService;

    @GetMapping("/page")
    @Operation(summary = "分页查询 API 日志")
    public ApiResponse<PageResult<AuditApiLogDTO>> pageQuery(AuditApiLogQuery query) {
        List<AuditApiLogDTO> list = auditApiLogService.pageQuery(query);
        Long total = auditApiLogService.countQuery(query);
        int pageNum = query.getPageNum() != null ? query.getPageNum() : 1;
        int pageSize = query.getPageSize() != null ? query.getPageSize() : 10;
        int pages = (int) Math.ceil((double) total / pageSize);
        PageResult<AuditApiLogDTO> pageResult = PageResult.<AuditApiLogDTO>builder()
                .list(list)
                .total(total)
                .pageNum(pageNum)
                .pageSize(pageSize)
                .pages(pages)
                .build();
        return ApiResponse.success(pageResult);
    }

    @GetMapping("/stats")
    @Operation(summary = "获取统计信息")
    public ApiResponse<AuditApiStatsDTO> getStats(AuditApiLogQuery query) {
        AuditApiStatsDTO stats = auditApiLogService.getStats(query);
        return ApiResponse.success(stats);
    }

    @GetMapping("/export")
    @Operation(summary = "导出 API 日志")
    public ApiResponse<List<AuditApiLogDTO>> exportList(AuditApiLogQuery query) {
        List<AuditApiLogDTO> list = auditApiLogService.exportList(query);
        return ApiResponse.success(list);
    }
}
