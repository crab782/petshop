package com.petshop.controller;

import com.petshop.dto.MessagePreferenceDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.MessagePreferenceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "消息偏好设置", description = "用户消息偏好设置相关接口")
@RestController
@RequestMapping("/api/message-preferences")
public class MessagePreferenceController {

    @Autowired
    private MessagePreferenceService preferenceService;

    @Operation(summary = "获取用户偏好", description = "获取用户的消息偏好设置")
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<MessagePreferenceDTO>> getPreference(
            @Parameter(description = "用户ID") @PathVariable Long userId) {
        MessagePreferenceDTO preference = preferenceService.getPreferenceByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(preference));
    }

    @Operation(summary = "更新用户偏好", description = "更新用户的消息偏好设置")
    @PutMapping
    public ResponseEntity<ApiResponse<MessagePreferenceDTO>> updatePreference(
            @Parameter(description = "偏好设置") @RequestBody MessagePreferenceDTO preference) {
        MessagePreferenceDTO updated = preferenceService.createOrUpdatePreference(preference);
        return ResponseEntity.ok(ApiResponse.success("偏好设置更新成功", updated));
    }

    @Operation(summary = "更新接收渠道", description = "更新用户的接收渠道偏好")
    @PutMapping("/{userId}/channels")
    public ResponseEntity<ApiResponse<MessagePreferenceDTO>> updateChannels(
            @Parameter(description = "用户ID") @PathVariable Long userId,
            @Parameter(description = "渠道列表") @RequestParam String channels) {
        MessagePreferenceDTO preference = preferenceService.updateChannels(userId, channels);
        return ResponseEntity.ok(ApiResponse.success("渠道设置更新成功", preference));
    }

    @Operation(summary = "更新消息类型", description = "更新用户接收的消息类型偏好")
    @PutMapping("/{userId}/types")
    public ResponseEntity<ApiResponse<MessagePreferenceDTO>> updateTypes(
            @Parameter(description = "用户ID") @PathVariable Long userId,
            @Parameter(description = "消息类型列表") @RequestParam String types) {
        MessagePreferenceDTO preference = preferenceService.updateTypes(userId, types);
        return ResponseEntity.ok(ApiResponse.success("消息类型设置更新成功", preference));
    }

    @Operation(summary = "更新免打扰时间", description = "更新用户的免打扰时间段")
    @PutMapping("/{userId}/quiet-mode")
    public ResponseEntity<ApiResponse<MessagePreferenceDTO>> updateQuietMode(
            @Parameter(description = "用户ID") @PathVariable Long userId,
            @Parameter(description = "开始时间") @RequestParam(required = false) String quietModeStart,
            @Parameter(description = "结束时间") @RequestParam(required = false) String quietModeEnd) {
        MessagePreferenceDTO preference = preferenceService.updateQuietMode(userId, quietModeStart, quietModeEnd);
        return ResponseEntity.ok(ApiResponse.success("免打扰时间设置更新成功", preference));
    }

    @Operation(summary = "检查是否在免打扰时间", description = "检查用户当前是否在免打扰时间")
    @GetMapping("/{userId}/quiet-mode/check")
    public ResponseEntity<ApiResponse<Boolean>> isInQuietMode(
            @Parameter(description = "用户ID") @PathVariable Long userId) {
        boolean inQuietMode = preferenceService.isInQuietMode(userId);
        return ResponseEntity.ok(ApiResponse.success(inQuietMode));
    }

    @Operation(summary = "检查渠道是否启用", description = "检查用户的某个渠道是否启用")
    @GetMapping("/{userId}/channel/{channel}/enabled")
    public ResponseEntity<ApiResponse<Boolean>> isChannelEnabled(
            @Parameter(description = "用户ID") @PathVariable Long userId,
            @Parameter(description = "渠道") @PathVariable String channel) {
        boolean enabled = preferenceService.isChannelEnabled(userId, channel);
        return ResponseEntity.ok(ApiResponse.success(enabled));
    }
}
