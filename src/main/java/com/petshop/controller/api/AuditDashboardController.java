package com.petshop.controller.api;

import com.petshop.dto.audit.*;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.audit.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 审计仪表盘 Controller
 */
@RestController
@RequestMapping("/api/admin/audit/dashboard")
@Tag(name = "审计仪表盘", description = "审计数据统计概览")
@PreAuthorize("hasRole('ADMIN')")
public class AuditDashboardController {

    @Autowired
    private AuditOperationLogService auditOperationLogService;

    @Autowired
    private AuditLoginLogService auditLoginLogService;

    @Autowired
    private AuditApiLogService auditApiLogService;

    @Autowired
    private AuditSecurityAlertService auditSecurityAlertService;

    @GetMapping("/overview")
    @Operation(summary = "获取审计概览数据")
    public ApiResponse<Map<String, Object>> getOverview() {
        Map<String, Object> overview = new HashMap<>();

        // 操作日志统计
        AuditOperationLogQuery opQuery = new AuditOperationLogQuery();
        opQuery.setStartTime(LocalDateTime.now().minusDays(7));
        opQuery.setEndTime(LocalDateTime.now());
        AuditOperationLogStatsDTO opStats = auditOperationLogService.getStats(opQuery);
        overview.put("operationLog", opStats);

        // 登录日志统计
        AuditLoginLogQuery loginQuery = new AuditLoginLogQuery();
        loginQuery.setStartTime(LocalDateTime.now().minusDays(7));
        loginQuery.setEndTime(LocalDateTime.now());
        AuditLoginStatsDTO loginStats = auditLoginLogService.getStats(loginQuery);
        overview.put("loginLog", loginStats);

        // API 日志统计
        AuditApiLogQuery apiQuery = new AuditApiLogQuery();
        apiQuery.setStartTime(LocalDateTime.now().minusDays(7));
        apiQuery.setEndTime(LocalDateTime.now());
        AuditApiStatsDTO apiStats = auditApiLogService.getStats(apiQuery);
        overview.put("apiLog", apiStats);

        // 安全告警统计
        AuditAlertQuery alertQuery = new AuditAlertQuery();
        AuditAlertStatsDTO alertStats = auditSecurityAlertService.getStats(alertQuery);
        overview.put("securityAlert", alertStats);

        return ApiResponse.success(overview);
    }

    @GetMapping("/stats")
    @Operation(summary = "获取详细统计数据")
    public ApiResponse<Map<String, Object>> getStats(@RequestParam(required = false) String type) {
        Map<String, Object> stats = new HashMap<>();

        if (type == null || "operation".equals(type)) {
            AuditOperationLogQuery query = new AuditOperationLogQuery();
            query.setStartTime(LocalDateTime.now().minusDays(30));
            query.setEndTime(LocalDateTime.now());
            stats.put("operation", auditOperationLogService.getStats(query));
        }

        if (type == null || "login".equals(type)) {
            AuditLoginLogQuery query = new AuditLoginLogQuery();
            query.setStartTime(LocalDateTime.now().minusDays(30));
            query.setEndTime(LocalDateTime.now());
            stats.put("login", auditLoginLogService.getStats(query));
        }

        if (type == null || "api".equals(type)) {
            AuditApiLogQuery query = new AuditApiLogQuery();
            query.setStartTime(LocalDateTime.now().minusDays(30));
            query.setEndTime(LocalDateTime.now());
            stats.put("api", auditApiLogService.getStats(query));
        }

        if (type == null || "alert".equals(type)) {
            AuditAlertQuery query = new AuditAlertQuery();
            stats.put("alert", auditSecurityAlertService.getStats(query));
        }

        return ApiResponse.success(stats);
    }
}
