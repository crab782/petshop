package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.service.api.ApiKeyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 开发者端：密钥管理控制器
 */
@RestController
@RequestMapping("/api/v1/developer/api-keys")
@RequiredArgsConstructor
@Tag(name = "开发者端 - 密钥管理", description = "开发者 API 密钥管理接口")
public class DeveloperApiKeyController {

    private final ApiKeyService apiKeyService;

    @PostMapping
    @Operation(summary = "创建密钥", description = "为应用创建新的 API 密钥")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> createApiKey(
            @Valid @RequestBody ApiKeyCreateDTO dto) {
        
        ApiKeyDTO result = apiKeyService.createApiKey(dto);
        return ResponseEntity.ok(ApiResponse.success("密钥创建成功", result));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取密钥详情", description = "根据密钥 ID 获取详细信息")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> getApiKey(
            @Parameter(description = "密钥 ID", required = true) @PathVariable Integer id) {
        
        ApiKeyDTO dto = apiKeyService.getApiKeyById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "密钥不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/app/{appId}")
    @Operation(summary = "获取应用密钥列表", description = "获取指定应用的所有密钥列表")
    public ResponseEntity<ApiResponse<List<ApiKeyDTO>>> getApiKeysByAppId(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer appId) {
        
        List<ApiKeyDTO> keys = apiKeyService.getApiKeysByAppId(appId);
        return ResponseEntity.ok(ApiResponse.success(keys));
    }

    @PutMapping("/{id}/permissions")
    @Operation(summary = "更新密钥权限", description = "更新密钥的 IP 白名单和限流配置")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> updatePermissions(
            @Parameter(description = "密钥 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "IP 白名单") @RequestParam(required = false) String ipWhitelist,
            @Parameter(description = "每日限制") @RequestParam(required = false) Integer dailyLimit,
            @Parameter(description = "限流值") @RequestParam(required = false) Integer rateLimit) {
        
        ApiKeyDTO dto = apiKeyService.updateApiKeyPermissions(id, ipWhitelist, dailyLimit, rateLimit);
        return ResponseEntity.ok(ApiResponse.success("权限更新成功", dto));
    }

    @PostMapping("/{id}/rotate")
    @Operation(summary = "轮换密钥", description = "重新生成密钥的 Secret Key")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> rotateApiKey(
            @Parameter(description = "密钥 ID", required = true) @PathVariable Integer id) {
        
        ApiKeyDTO dto = apiKeyService.rotateApiKey(id);
        return ResponseEntity.ok(ApiResponse.success("密钥轮换成功", dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "撤销密钥", description = "撤销指定的 API 密钥")
    public ResponseEntity<ApiResponse<Boolean>> revokeApiKey(
            @Parameter(description = "密钥 ID", required = true) @PathVariable Integer id) {
        
        boolean result = apiKeyService.revokeApiKey(id);
        return ResponseEntity.ok(ApiResponse.success("密钥撤销成功", result));
    }
}
