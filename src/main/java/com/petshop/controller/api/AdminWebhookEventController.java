package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.service.api.WebhookEventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 平台端：Webhook 事件监控控制器
 */
@RestController
@RequestMapping("/api/v1/admin/webhook-events")
@RequiredArgsConstructor
@Tag(name = "平台端-Webhook 事件监控", description = "平台端 Webhook 事件监控和管理接口")
public class AdminWebhookEventController {

    private final WebhookEventService webhookEventService;

    @GetMapping
    @Operation(summary = "获取事件列表", description = "获取所有 Webhook 事件列表")
    public ResponseEntity<ApiResponse<List<WebhookEvent>>> listEvents(
            @RequestParam(required = false) Integer subscriptionId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "20") Integer size) {
        
        List<WebhookEvent> events = webhookEventService.getEventsBySubscriptionId(subscriptionId, size * page);
        return ResponseEntity.ok(ApiResponse.success(events));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取事件详情", description = "根据事件 ID 获取详细信息")
    public ResponseEntity<ApiResponse<WebhookEvent>> getEvent(
            @Parameter(description = "事件 ID", required = true) @PathVariable Integer id) {
        
        WebhookEvent event = webhookEventService.getEventById(id);
        if (event == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(event));
    }

    @GetMapping("/failed")
    @Operation(summary = "获取失败事件", description = "获取所有失败的 Webhook 事件")
    public ResponseEntity<ApiResponse<List<WebhookEvent>>> getFailedEvents(
            @RequestParam(defaultValue = "50") Integer limit) {
        
        List<WebhookEvent> events = webhookEventService.getFailedEvents(limit);
        return ResponseEntity.ok(ApiResponse.success(events));
    }

    @PostMapping("/{id}/retry")
    @Operation(summary = "重试事件", description = "手动重试指定的 Webhook 事件")
    public ResponseEntity<ApiResponse<Boolean>> retryEvent(
            @Parameter(description = "事件 ID", required = true) @PathVariable Integer id) {
        
        WebhookEvent event = webhookEventService.getEventById(id);
        if (event == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "事件不存在"));
        }

        boolean result = webhookEventService.updateEventStatus(id, "pending", null, null);
        return ResponseEntity.ok(ApiResponse.success("重试请求已提交", result));
    }
}
