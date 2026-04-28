package com.petshop.controller;

import com.petshop.dto.MessageDTO;
import com.petshop.dto.MessageStatsDTO;
import com.petshop.dto.SendMessageRequest;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "消息管理", description = "消息相关接口")
@RestController
@RequestMapping("/api/messages")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @Operation(summary = "发送消息", description = "发送新消息")
    @PostMapping
    public ResponseEntity<ApiResponse<MessageDTO>> sendMessage(
            @Parameter(description = "消息信息") @Valid @RequestBody SendMessageRequest request) {
        MessageDTO message = messageService.sendMessage(request);
        return ResponseEntity.ok(ApiResponse.success("消息发送成功", message));
    }

    @Operation(summary = "获取消息列表", description = "获取用户的消息列表")
    @GetMapping
    public ResponseEntity<ApiResponse<List<MessageDTO>>> getMessages(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "消息类型") @RequestParam(required = false) String type,
            @Parameter(description = "是否已读") @RequestParam(required = false) Boolean isRead,
            @Parameter(description = "优先级") @RequestParam(required = false) Integer priority,
            @Parameter(description = "页码") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int size) {
        List<MessageDTO> messages = messageService.getMessagesByUserId(userId, type, isRead, priority, page, size);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @Operation(summary = "获取未读消息", description = "获取用户的未读消息列表")
    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<List<MessageDTO>>> getUnreadMessages(
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        List<MessageDTO> messages = messageService.getUnreadMessages(userId);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @Operation(summary = "获取未读消息数量", description = "获取用户的未读消息数量")
    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        int count = messageService.getUnreadCount(userId);
        return ResponseEntity.ok(ApiResponse.success((long) count));
    }

    @Operation(summary = "获取消息详情", description = "根据ID获取消息详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MessageDTO>> getMessage(
            @Parameter(description = "消息ID") @PathVariable Long id) {
        MessageDTO message = messageService.getMessageById(id);
        return ResponseEntity.ok(ApiResponse.success(message));
    }

    @Operation(summary = "标记消息已读", description = "将消息标记为已读")
    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @Parameter(description = "消息ID") @PathVariable Long id,
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        messageService.markAsRead(id, userId);
        return ResponseEntity.ok(ApiResponse.success("标记成功", null));
    }

    @Operation(summary = "标记全部已读", description = "将用户所有消息标记为已读")
    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        messageService.markAllAsRead(userId);
        return ResponseEntity.ok(ApiResponse.success("全部标记成功", null));
    }

    @Operation(summary = "批量标记已读", description = "批量将消息标记为已读")
    @PutMapping("/batch-read")
    public ResponseEntity<ApiResponse<Void>> markBatchAsRead(
            @Parameter(description = "消息ID列表") @RequestBody List<Long> ids,
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        messageService.markBatchAsRead(ids, userId);
        return ResponseEntity.ok(ApiResponse.success("批量标记成功", null));
    }

    @Operation(summary = "删除消息", description = "删除指定消息")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMessage(
            @Parameter(description = "消息ID") @PathVariable Long id,
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        messageService.deleteMessage(id, userId);
        return ResponseEntity.ok(ApiResponse.success("删除成功", null));
    }

    @Operation(summary = "批量删除消息", description = "批量删除消息")
    @DeleteMapping("/batch")
    public ResponseEntity<ApiResponse<Void>> deleteBatch(
            @Parameter(description = "消息ID列表") @RequestBody List<Long> ids,
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        messageService.deleteBatch(ids, userId);
        return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
    }

    @Operation(summary = "获取消息统计", description = "获取用户的消息统计信息")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<MessageStatsDTO>> getMessageStats(
            @Parameter(description = "用户ID") @RequestParam Long userId) {
        MessageStatsDTO stats = messageService.getMessageStats(userId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "搜索消息", description = "搜索用户的消息")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<MessageDTO>>> searchMessages(
            @Parameter(description = "用户ID") @RequestParam Long userId,
            @Parameter(description = "关键词") @RequestParam String keyword,
            @Parameter(description = "页码") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int size) {
        List<MessageDTO> messages = messageService.searchMessages(userId, keyword, page, size);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }
}
