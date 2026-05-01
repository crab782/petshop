package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiAlertRuleDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.bi.BiAlertLog;
import com.petshop.entity.bi.BiAlertRule;
import com.petshop.service.bi.BiAlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "BI 告警管理", description = "BI 决策支持 - 告警管理接口")
@RestController
@RequestMapping("/api/admin/bi/alerts")
@RequiredArgsConstructor
public class BiAlertController {

    private final BiAlertService biAlertService;

    @Operation(summary = "获取告警规则列表", description = "分页获取告警规则列表，支持筛选")
    @GetMapping("/rules")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<BiAlertRule>> getAlertRules(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "告警级别") @RequestParam(required = false) String alertLevel,
            @Parameter(description = "是否启用") @RequestParam(required = false) Boolean isEnabled) {
        Page<BiAlertRule> page = new Page<>(current, size);
        Page<BiAlertRule> result = biAlertService.getAlertRules(page, alertLevel, isEnabled);
        return ApiResponse.success(result);
    }

    @Operation(summary = "创建告警规则", description = "创建新的告警规则")
    @PostMapping("/rules")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiAlertRule> createAlertRule(
            @Parameter(description = "告警规则 DTO", required = true) @RequestBody BiAlertRuleDTO ruleDTO) {
        BiAlertRule rule = biAlertService.createAlertRule(ruleDTO);
        return ApiResponse.success("告警规则创建成功", rule);
    }

    @Operation(summary = "更新告警规则", description = "更新现有告警规则")
    @PutMapping("/rules/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiAlertRule> updateAlertRule(
            @Parameter(description = "告警规则 ID", required = true) @PathVariable Long id,
            @Parameter(description = "告警规则 DTO", required = true) @RequestBody BiAlertRuleDTO ruleDTO) {
        BiAlertRule rule = biAlertService.updateAlertRule(id, ruleDTO);
        return ApiResponse.success("告警规则更新成功", rule);
    }

    @Operation(summary = "删除告警规则", description = "删除指定的告警规则")
    @DeleteMapping("/rules/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteAlertRule(
            @Parameter(description = "告警规则 ID", required = true) @PathVariable Long id) {
        biAlertService.deleteAlertRule(id);
        return ApiResponse.success("告警规则删除成功", null);
    }

    @Operation(summary = "测试告警规则", description = "测试告警规则是否能正常触发")
    @PostMapping("/test/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> testAlertRule(
            @Parameter(description = "告警规则 ID", required = true) @PathVariable Long id) {
        biAlertService.testAlertRule(id);
        return ApiResponse.success("告警规则测试完成", null);
    }

    @Operation(summary = "获取告警日志列表", description = "获取告警日志列表，支持筛选")
    @GetMapping("/logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<BiAlertLog>> getAlertLogs(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate,
            @Parameter(description = "告警级别") @RequestParam(required = false) String alertLevel,
            @Parameter(description = "是否已处理") @RequestParam(required = false) Boolean isHandled) {
        List<BiAlertLog> logs = biAlertService.getAlertLogs(startDate, endDate, alertLevel, isHandled);
        return ApiResponse.success(logs);
    }

    @Operation(summary = "分页获取告警日志", description = "分页获取告警日志列表")
    @GetMapping("/logs/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<BiAlertLog>> getAlertLogsPage(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate,
            @Parameter(description = "告警级别") @RequestParam(required = false) String alertLevel,
            @Parameter(description = "是否已处理") @RequestParam(required = false) Boolean isHandled) {
        Page<BiAlertLog> page = new Page<>(current, size);
        Page<BiAlertLog> result = biAlertService.getAlertLogsPage(page, startDate, endDate, alertLevel, isHandled);
        return ApiResponse.success(result);
    }

    @Operation(summary = "处理告警", description = "标记告警为已处理")
    @PostMapping("/logs/{id}/handle")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> handleAlert(
            @Parameter(description = "告警日志 ID", required = true) @PathVariable Long id,
            @Parameter(description = "处理备注", required = true) @RequestParam String remark) {
        // 从安全上下文中获取当前用户 ID（实际应用中应该从 JWT token 中获取）
        Long currentUserId = getCurrentUserId();
        biAlertService.handleAlert(id, currentUserId, remark);
        return ApiResponse.success("告警已处理", null);
    }

    @Operation(summary = "手动触发告警", description = "手动触发指定规则的告警")
    @PostMapping("/trigger/{ruleId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> triggerAlert(
            @Parameter(description = "告警规则 ID", required = true) @PathVariable Long ruleId,
            @Parameter(description = "告警内容", required = true) @RequestParam String alertContent,
            @Parameter(description = "告警数据") @RequestParam(required = false) String alertData) {
        biAlertService.triggerAlert(ruleId, alertContent, alertData);
        return ApiResponse.success("告警已触发", null);
    }

    @Operation(summary = "获取告警统计", description = "获取告警统计数据")
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getAlertStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        // 统计总数
        List<BiAlertLog> allLogs = biAlertService.getAlertLogs(startDate, endDate, null, null);
        stats.put("total", allLogs.size());
        
        // 按级别统计
        stats.put("info", biAlertService.getAlertLogs(startDate, endDate, "info", null).size());
        stats.put("warning", biAlertService.getAlertLogs(startDate, endDate, "warning", null).size());
        stats.put("critical", biAlertService.getAlertLogs(startDate, endDate, "critical", null).size());
        
        // 按处理状态统计
        stats.put("handled", biAlertService.getAlertLogs(startDate, endDate, null, true).size());
        stats.put("unhandled", biAlertService.getAlertLogs(startDate, endDate, null, false).size());
        
        return ApiResponse.success(stats);
    }

    /**
     * 获取当前用户 ID
     * 实际应用中应该从 JWT token 中解析用户信息
     */
    private Long getCurrentUserId() {
        // 这里仅作为示例，实际应用中应该从安全上下文中获取
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        // 模拟返回用户 ID，实际应用中应该查询数据库获取用户 ID
        return 1L;
    }
}
