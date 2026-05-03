package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.service.audit.AuditLoginLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 登录日志审计 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/login-log")
@Tag(name = "登录日志审计", description = "登录日志查询和管理")
@PreAuthorize("hasRole('ADMIN')")
public class AuditLoginLogController {

    @Autowired
    private AuditLoginLogService auditLoginLogService;

    @GetMapping("/page")
    @Operation(summary = "分页查询登录日志")
    public ApiResponse<PageResult<AuditLoginLogDTO>> pageQuery(AuditLoginLogQuery query) {
        List<AuditLoginLogDTO> list = auditLoginLogService.pageQuery(query);
        Long total = auditLoginLogService.countQuery(query);
        int pageSize = query.getPageSize() != null ? query.getPageSize() : 10;
        int pageNum = query.getPageNum() != null ? query.getPageNum() : 1;
        PageResult<AuditLoginLogDTO> pageResult = PageResult.<AuditLoginLogDTO>builder()
                .list(list)
                .total(total)
                .pageNum(pageNum)
                .pageSize(pageSize)
                .pages((int) Math.ceil((double) total / pageSize))
                .build();
        return ApiResponse.success(pageResult);
    }

    @GetMapping("/stats")
    @Operation(summary = "获取统计信息")
    public ApiResponse<AuditLoginStatsDTO> getStats(AuditLoginLogQuery query) {
        AuditLoginStatsDTO stats = auditLoginLogService.getStats(query);
        return ApiResponse.success(stats);
    }

    @GetMapping("/export")
    @Operation(summary = "导出登录日志")
    public ApiResponse<List<AuditLoginLogDTO>> exportList(AuditLoginLogQuery query) {
        List<AuditLoginLogDTO> list = auditLoginLogService.exportList(query);
        return ApiResponse.success(list);
    }
}
