package com.petshop.controller.admin.oa;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Activity;
import com.petshop.service.ActivityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端活动管理控制器
 * 提供活动的创建、编辑、删除、启用/禁用、查询、统计等功能
 */
@Tag(name = "平台端活动管理", description = "平台端 OA 活动管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/activity")
@PreAuthorize("hasRole('ADMIN')")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    // ==================== 活动管理接口 ====================

    /**
     * 创建活动
     *
     * @param activity 活动信息
     * @return 活动 ID
     */
    @Operation(summary = "创建活动", description = "创建新的活动，包含活动名称、类型、时间、描述等信息")
    @PostMapping
    public ResponseEntity<ApiResponse<Integer>> createActivity(
            @Valid @RequestBody @Parameter(description = "活动信息") Activity activity) {
        Activity created = activityService.create(activity);
        return ResponseEntity.ok(ApiResponse.success("活动创建成功", created.getId()));
    }

    /**
     * 更新活动
     *
     * @param id 活动 ID
     * @param activity 活动信息
     * @return 更新后的活动信息
     */
    @Operation(summary = "更新活动", description = "更新活动信息，包括活动名称、类型、时间、描述等")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Activity>> updateActivity(
            @PathVariable @Parameter(description = "活动 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "活动信息") Activity activity) {
        Activity updated = activityService.update(id, activity);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }

    /**
     * 删除活动
     *
     * @param id 活动 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除活动", description = "删除活动")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteActivity(
            @PathVariable @Parameter(description = "活动 ID") Integer id) {
        activityService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(true, "活动删除成功"));
    }

    /**
     * 获取活动详情
     *
     * @param id 活动 ID
     * @return 活动详情
     */
    @Operation(summary = "获取活动详情", description = "根据活动 ID 获取活动详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Activity>> getActivityDetail(
            @PathVariable @Parameter(description = "活动 ID") Integer id) {
        Activity activity = activityService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(activity));
    }

    /**
     * 获取活动列表
     *
     * @param keyword 搜索关键字（可选）
     * @param type 活动类型（可选）
     * @param status 活动状态（可选）
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @param page 页码（可选，默认 0）
     * @param pageSize 每页大小（可选，默认 10）
     * @return 活动列表
     */
    @Operation(summary = "获取活动列表", description = "获取活动列表，支持关键字、类型、状态、日期范围筛选和分页")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getActivityList(
            @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword,
            @RequestParam(required = false) @Parameter(description = "活动类型") String type,
            @RequestParam(required = false) @Parameter(description = "活动状态") String status,
            @RequestParam(required = false) @Parameter(description = "开始日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        org.springframework.data.domain.Page<Activity> activityPage = activityService.searchActivities(
            keyword, type, status,
            startDate != null ? startDate.atStartOfDay() : null,
            endDate != null ? endDate.atTime(23, 59, 59) : null,
            page, pageSize);
        
        Map<String, Object> result = new HashMap<>();
        result.put("content", activityPage.getContent());
        result.put("totalElements", activityPage.getTotalElements());
        result.put("totalPages", activityPage.getTotalPages());
        result.put("number", activityPage.getNumber());
        result.put("size", activityPage.getSize());
        result.put("first", activityPage.isFirst());
        result.put("last", activityPage.isLast());
        result.put("hasNext", activityPage.hasNext());
        result.put("hasPrevious", activityPage.hasPrevious());
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    // ==================== 活动状态管理接口 ====================

    /**
     * 启用活动
     *
     * @param id 活动 ID
     * @return 是否操作成功
     */
    @Operation(summary = "启用活动", description = "启用已禁用的活动")
    @PostMapping("/{id}/enable")
    public ResponseEntity<ApiResponse<Boolean>> enableActivity(
            @PathVariable @Parameter(description = "活动 ID") Integer id) {
        activityService.updateStatus(id, "enabled");
        return ResponseEntity.ok(ApiResponse.success(true, "活动启用成功"));
    }

    /**
     * 禁用活动
     *
     * @param id 活动 ID
     * @return 是否操作成功
     */
    @Operation(summary = "禁用活动", description = "禁用已启用的活动")
    @PostMapping("/{id}/disable")
    public ResponseEntity<ApiResponse<Boolean>> disableActivity(
            @PathVariable @Parameter(description = "活动 ID") Integer id) {
        activityService.updateStatus(id, "disabled");
        return ResponseEntity.ok(ApiResponse.success(true, "活动禁用成功"));
    }

    /**
     * 批量启用活动
     *
     * @param ids 活动 ID 列表
     * @return 成功启用的数量
     */
    @Operation(summary = "批量启用活动", description = "批量启用多个活动")
    @PostMapping("/batch-enable")
    public ResponseEntity<ApiResponse<Integer>> batchEnableActivities(
            @RequestBody @Parameter(description = "活动 ID 列表", required = true) List<Integer> ids) {
        int count = activityService.batchUpdateStatus(ids, "enabled");
        return ResponseEntity.ok(ApiResponse.success(count, "批量启用成功"));
    }

    /**
     * 批量禁用活动
     *
     * @param ids 活动 ID 列表
     * @return 成功禁用的数量
     */
    @Operation(summary = "批量禁用活动", description = "批量禁用多个活动")
    @PostMapping("/batch-disable")
    public ResponseEntity<ApiResponse<Integer>> batchDisableActivities(
            @RequestBody @Parameter(description = "活动 ID 列表", required = true) List<Integer> ids) {
        int count = activityService.batchUpdateStatus(ids, "disabled");
        return ResponseEntity.ok(ApiResponse.success(count, "批量禁用成功"));
    }

    /**
     * 批量删除活动
     *
     * @param ids 活动 ID 列表
     * @return 成功删除的数量
     */
    @Operation(summary = "批量删除活动", description = "批量删除多个活动")
    @DeleteMapping("/batch-delete")
    public ResponseEntity<ApiResponse<Integer>> batchDeleteActivities(
            @RequestBody @Parameter(description = "活动 ID 列表", required = true) List<Integer> ids) {
        int count = activityService.batchDelete(ids);
        return ResponseEntity.ok(ApiResponse.success(count, "批量删除成功"));
    }

    // ==================== 活动统计接口 ====================

    /**
     * 获取活动统计信息
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 活动统计信息
     */
    @Operation(summary = "获取活动统计", description = "获取活动统计数据，包括总活动数、启用数、禁用数等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getActivityStats(
            @RequestParam @Parameter(description = "开始日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @Parameter(description = "结束日期", required = true) 
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        Map<String, Object> stats = new HashMap<>();
        org.springframework.data.domain.Page<Activity> allActivities = activityService.searchActivities(
            null, null, null,
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59),
            0, 1000);
        
        List<Activity> activities = allActivities.getContent();
        stats.put("totalCount", activities.size());
        stats.put("enabledCount", activities.stream()
            .filter(a -> "enabled".equals(a.getStatus())).count());
        stats.put("disabledCount", activities.stream()
            .filter(a -> "disabled".equals(a.getStatus())).count());
        
        Map<String, Long> typeStats = activities.stream()
            .collect(java.util.stream.Collectors.groupingBy(
                Activity::getType,
                java.util.stream.Collectors.counting()));
        stats.put("typeStats", typeStats);
        
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
