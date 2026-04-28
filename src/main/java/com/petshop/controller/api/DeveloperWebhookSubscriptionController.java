package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.WebhookSubscriptionCreateDTO;
import com.petshop.dto.api.WebhookSubscriptionDTO;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.service.api.WebhookSubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 开发者端：Webhook 订阅管理控制器
 */
@RestController
@RequestMapping("/api/v1/developer/webhook-subscriptions")
@RequiredArgsConstructor
@Tag(name = "开发者端-Webhook 订阅", description = "开发者 Webhook 订阅管理接口")
public class DeveloperWebhookSubscriptionController {

    private final WebhookSubscriptionService webhookSubscriptionService;

    @PostMapping
    @Operation(summary = "创建订阅", description = "创建新的 Webhook 事件订阅")
    public ResponseEntity<ApiResponse<WebhookSubscriptionDTO>> createSubscription(
            @Valid @RequestBody WebhookSubscriptionCreateDTO dto) {
        
        WebhookSubscriptionDTO result = webhookSubscriptionService.createSubscription(dto);
        return ResponseEntity.ok(ApiResponse.success("订阅创建成功", result));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取订阅详情", description = "根据订阅 ID 获取详细信息")
    public ResponseEntity<ApiResponse<WebhookSubscriptionDTO>> getSubscription(
            @Parameter(description = "订阅 ID", required = true) @PathVariable Integer id) {
        
        WebhookSubscriptionDTO dto = webhookSubscriptionService.getSubscriptionById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "订阅不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/app/{appId}")
    @Operation(summary = "获取应用订阅列表", description = "获取指定应用的所有 Webhook 订阅")
    public ResponseEntity<ApiResponse<List<WebhookSubscriptionDTO>>> getSubscriptionsByAppId(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer appId) {
        
        List<WebhookSubscriptionDTO> subscriptions = webhookSubscriptionService.getSubscriptionsByAppId(appId);
        return ResponseEntity.ok(ApiResponse.success(subscriptions));
    }

    @PutMapping("/{id}/enable")
    @Operation(summary = "启用订阅", description = "启用指定的 Webhook 订阅")
    public ResponseEntity<ApiResponse<Boolean>> enableSubscription(
            @Parameter(description = "订阅 ID", required = true) @PathVariable Integer id) {
        
        boolean result = webhookSubscriptionService.enableSubscription(id);
        return ResponseEntity.ok(ApiResponse.success("订阅已启用", result));
    }

    @PutMapping("/{id}/disable")
    @Operation(summary = "禁用订阅", description = "禁用指定的 Webhook 订阅")
    public ResponseEntity<ApiResponse<Boolean>> disableSubscription(
            @Parameter(description = "订阅 ID", required = true) @PathVariable Integer id) {
        
        boolean result = webhookSubscriptionService.disableSubscription(id);
        return ResponseEntity.ok(ApiResponse.success("订阅已禁用", result));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除订阅", description = "删除指定的 Webhook 订阅")
    public ResponseEntity<ApiResponse<Boolean>> deleteSubscription(
            @Parameter(description = "订阅 ID", required = true) @PathVariable Integer id) {
        
        boolean result = webhookSubscriptionService.deleteSubscription(id);
        return ResponseEntity.ok(ApiResponse.success("订阅已删除", result));
    }
}
