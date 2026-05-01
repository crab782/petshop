package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/mobile/message")
@Tag(name = "移动端-消息管理", description = "移动端消息相关接口")
public class MobileMessageController {

    @Autowired
    private MessageService messageService;

    @Operation(summary = "获取消息列表", description = "分页获取消息列表")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<PageResponse<MessageDTO>>> getMessageList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String type) {
        try {
            Long userId = getCurrentUserId();
            java.util.List<MessageDTO> messages = messageService.getMessagesByUserId(userId, type, null, null, page - 1, pageSize);
            
            PageResponse<MessageDTO> response = new PageResponse<>();
            response.setList(messages);
            response.setTotal((long) messageService.getUnreadCount(userId));
            response.setPage(page);
            response.setPageSize(pageSize);
            response.setTotalPages(1);
            
            return ResponseEntity.ok(ApiResponse.success("获取成功", response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取消息列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取消息详情", description = "根据ID获取消息详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MessageDTO>> getMessageDetail(@PathVariable Long id) {
        try {
            MessageDTO message = messageService.getMessageById(id);
            return ResponseEntity.ok(ApiResponse.success("获取成功", message));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取消息详情失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "标记已读", description = "标记消息为已读")
    @PostMapping("/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(@RequestBody Map<String, Long> request) {
        try {
            Long id = request.get("id");
            Long userId = getCurrentUserId();
            messageService.markAsRead(id, userId);
            return ResponseEntity.ok(ApiResponse.success("标记成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "标记已读失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "全部已读", description = "标记所有消息为已读")
    @PostMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead() {
        try {
            Long userId = getCurrentUserId();
            messageService.markAllAsRead(userId);
            return ResponseEntity.ok(ApiResponse.success("标记成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "标记全部已读失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取未读数量", description = "获取未读消息数量")
    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> getUnreadCount() {
        try {
            Long userId = getCurrentUserId();
            int count = messageService.getUnreadCount(userId);
            Map<String, Integer> result = new HashMap<>();
            result.put("count", count);
            return ResponseEntity.ok(ApiResponse.success("获取成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取未读数量失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "删除消息", description = "删除消息")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMessage(@PathVariable Long id) {
        try {
            Long userId = getCurrentUserId();
            messageService.deleteMessage(id, userId);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除消息失败: " + e.getMessage()));
        }
    }
    
    private Long getCurrentUserId() {
        return 1L;
    }
}
