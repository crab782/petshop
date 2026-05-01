package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.crm.CrmUserBehavior;
import com.petshop.service.crm.CrmUserBehaviorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/crm/users")
@Tag(name = "平台端 CRM - 用户行为管理", description = "平台管理员使用的 CRM 用户行为管理 API")
@SecurityRequirement(name = "sessionAuth")
public class CrmUserBehaviorController {

    @Autowired
    private CrmUserBehaviorService crmUserBehaviorService;

    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    @Operation(summary = "获取用户行为列表", description = "获取指定用户的行为列表")
    @GetMapping("/{userId}/behaviors")
    public ApiResponse<PageResponse<CrmUserBehavior>> getUserBehaviors(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "每页数量", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "行为类型") @RequestParam(required = false) String behaviorType) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Page<CrmUserBehavior> behaviorPage = crmUserBehaviorService.getBehaviors(page, size, userId, behaviorType);
        
        PageResponse<CrmUserBehavior> pageResponse = PageResponse.<CrmUserBehavior>builder()
                .data(behaviorPage.getRecords())
                .total(behaviorPage.getTotal())
                .page((int) behaviorPage.getCurrent())
                .pageSize((int) behaviorPage.getSize())
                .totalPages((int) ((behaviorPage.getTotal() + size - 1) / size))
                .build();
        
        return ApiResponse.success(pageResponse);
    }

    @Operation(summary = "获取用户行为分析", description = "分析指定用户的行为数据")
    @GetMapping("/{userId}/analytics")
    public ApiResponse<Map<String, Object>> getUserBehaviorAnalytics(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> analytics = crmUserBehaviorService.analyzeUserBehavior(userId);
        return ApiResponse.success(analytics);
    }

    @Operation(summary = "获取用户行为列表（按时间范围）", description = "获取指定用户在时间范围内的行为列表")
    @GetMapping("/{userId}/behaviors/range")
    public ApiResponse<List<CrmUserBehavior>> getUserBehaviorsByTimeRange(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "开始时间", required = true) @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间", required = true) @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmUserBehavior> behaviors = crmUserBehaviorService.getUserBehaviorsByTimeRange(userId, startTime, endTime);
        return ApiResponse.success(behaviors);
    }

    @Operation(summary = "获取用户行为列表（按类型）", description = "获取指定用户指定类型的行为列表")
    @GetMapping("/{userId}/behaviors/type/{behaviorType}")
    public ApiResponse<List<CrmUserBehavior>> getUserBehaviorsByType(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "行为类型", required = true) @PathVariable String behaviorType) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        List<CrmUserBehavior> behaviors = crmUserBehaviorService.getUserBehaviorsByType(userId, behaviorType);
        return ApiResponse.success(behaviors);
    }

    @Operation(summary = "记录用户行为", description = "记录用户的操作行为")
    @PostMapping("/{userId}/behaviors")
    public ApiResponse<Boolean> recordBehavior(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "行为类型", required = true) @RequestParam String behaviorType,
            @Parameter(description = "行为内容", required = true) @RequestParam String behaviorContent,
            @Parameter(description = "目标类型") @RequestParam(required = false) String targetType,
            @Parameter(description = "目标 ID") @RequestParam(required = false) Integer targetId) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        try {
            crmUserBehaviorService.recordBehavior(userId, behaviorType, behaviorContent, targetType, targetId);
            return ApiResponse.success("行为记录成功", true);
        } catch (Exception e) {
            return ApiResponse.error(500, "记录行为失败：" + e.getMessage());
        }
    }

    @Operation(summary = "获取行为统计", description = "获取用户行为统计数据")
    @GetMapping("/behaviors/statistics")
    public ApiResponse<Map<String, Object>> getBehaviorStatistics() {
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        Map<String, Object> stats = crmUserBehaviorService.getBehaviorStatistics();
        return ApiResponse.success(stats);
    }

    @Operation(summary = "获取用户行为数量", description = "获取指定用户指定类型的行为数量")
    @GetMapping("/{userId}/behaviors/type/{behaviorType}/count")
    public ApiResponse<Integer> countUserBehaviorByType(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "行为类型", required = true) @PathVariable String behaviorType) {
        
        if (!isAdminAuthenticated()) {
            return ApiResponse.error(401, "未授权访问");
        }

        int count = crmUserBehaviorService.countUserBehaviorByType(userId, behaviorType);
        return ApiResponse.success(count);
    }
}
