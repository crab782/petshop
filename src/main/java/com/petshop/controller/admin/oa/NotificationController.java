package com.petshop.controller.admin.oa;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.NotificationDTO;
import com.petshop.entity.Notification;
import com.petshop.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端通知管理控制器
 * 提供通知的创建、发送、查询、标记已读、删除等功能
 */
@Tag(name = "平台端通知管理", description = "平台端 OA 通知管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/notification")
@PreAuthorize("hasRole('ADMIN')")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // ==================== 通知管理接口 ====================

    /**
     * 创建并发送通知
     *
     * @param notification 通知信息
     * @return 通知 ID
     */
    @Operation(summary = "创建通知", description = "创建新的系统通知，可发送给指定用户或全体用户")
    @PostMapping
    public ResponseEntity<ApiResponse<Integer>> createNotification(
            @RequestBody @Parameter(description = "通知信息") Notification notification) {
        Notification saved = notificationService.save(notification);
        return ResponseEntity.ok(ApiResponse.success("通知创建成功", saved.getId()));
    }

    /**
     * 获取通知详情
     *
     * @param id 通知 ID
     * @return 通知详情
     */
    @Operation(summary = "获取通知详情", description = "根据通知 ID 获取通知详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Notification>> getNotificationDetail(
            @PathVariable @Parameter(description = "通知 ID") Integer id) {
        Notification notification = notificationService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(notification));
    }

    /**
     * 删除通知
     *
     * @param id 通知 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除通知", description = "删除通知")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteNotification(
            @PathVariable @Parameter(description = "通知 ID") Integer id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.ok(ApiResponse.success(true, "通知删除成功"));
    }

    // ==================== 通知查询接口 ====================

    /**
     * 获取通知列表
     *
     * @param userId 用户 ID（可选）
     * @param type 通知类型（可选）
     * @param isRead 是否已读（可选）
     * @return 通知列表
     */
    @Operation(summary = "获取通知列表", description = "获取通知列表，支持按用户、类型、已读状态筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<NotificationDTO>>> getNotificationList(
            @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId,
            @RequestParam(required = false) @Parameter(description = "通知类型") String type,
            @RequestParam(required = false) @Parameter(description = "是否已读") Boolean isRead) {
        
        List<NotificationDTO> notifications;
        if (userId != null) {
            notifications = notificationService.findByUserId(userId, type, isRead);
        } else {
            notifications = notificationService.findByUserId(0, type, isRead);
        }
        return ResponseEntity.ok(ApiResponse.success(notifications));
    }

    // ==================== 通知操作接口 ====================

    /**
     * 标记通知为已读
     *
     * @param id 通知 ID
     * @return 是否操作成功
     */
    @Operation(summary = "标记通知为已读", description = "将指定通知标记为已读状态")
    @PostMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Boolean>> markAsRead(
            @PathVariable @Parameter(description = "通知 ID") Integer id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.success(true, "标记已读成功"));
    }

    /**
     * 批量标记通知为已读
     *
     * @param ids 通知 ID 列表
     * @return 是否操作成功
     */
    @Operation(summary = "批量标记已读", description = "将多个通知批量标记为已读状态")
    @PostMapping("/batch-read")
    public ResponseEntity<ApiResponse<Boolean>> markBatchAsRead(
            @RequestBody @Parameter(description = "通知 ID 列表") List<Integer> ids) {
        notificationService.markBatchAsRead(ids, 0);
        return ResponseEntity.ok(ApiResponse.success(true, "批量标记已读成功"));
    }

    /**
     * 全部标记为已读
     *
     * @param userId 用户 ID
     * @return 是否操作成功
     */
    @Operation(summary = "全部标记已读", description = "将指定用户的所有通知标记为已读状态")
    @PostMapping("/read-all")
    public ResponseEntity<ApiResponse<Boolean>> markAllAsRead(
            @RequestParam @Parameter(description = "用户 ID", required = true) Integer userId) {
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.success(true, "全部标记已读成功"));
    }

    // ==================== 通知统计接口 ====================

    /**
     * 获取未读通知数量
     *
     * @param userId 用户 ID
     * @return 未读通知数量
     */
    @Operation(summary = "获取未读数量", description = "获取指定用户的未读通知数量")
    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUnreadCount(
            @RequestParam @Parameter(description = "用户 ID", required = true) Integer userId) {
        Map<String, Object> result = notificationService.getUnreadCountResponse(userId);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 获取通知统计信息
     *
     * @return 通知统计信息
     */
    @Operation(summary = "获取通知统计", description = "获取通知统计数据，包括总通知数、已读数、未读数等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNotificationStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCount", 0);
        stats.put("readCount", 0);
        stats.put("unreadCount", 0);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
