package com.petshop.controller.api;

import com.petshop.dto.api.ApiKeyCreateDTO;
import com.petshop.dto.api.ApiKeyDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.api.ApiKeyService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/api-keys")
public class ApiKeyController {

    @Autowired
    private ApiKeyService apiKeyService;

    @PostMapping
    public ResponseEntity<ApiResponse<ApiKeyDTO>> createApiKey(@RequestBody ApiKeyCreateDTO request) {
        try {
            ApiKeyDTO dto = apiKeyService.createApiKey(request);
            return ResponseEntity.ok(ApiResponse.success("创建API密钥成功", dto));
        } catch (Exception e) {
            log.error("创建API密钥失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> getApiKeyById(@PathVariable Integer id) {
        ApiKeyDTO dto = apiKeyService.getApiKeyById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "API密钥不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/application/{applicationId}")
    public ResponseEntity<ApiResponse<List<ApiKeyDTO>>> getApiKeysByAppId(@PathVariable Integer applicationId) {
        List<ApiKeyDTO> keys = apiKeyService.getApiKeysByAppId(applicationId);
        return ResponseEntity.ok(ApiResponse.success(keys));
    }

    @PutMapping("/{id}/permissions")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> updateApiKeyPermissions(
            @PathVariable Integer id,
            @RequestParam(required = false) String ipWhitelist,
            @RequestParam(required = false) Integer dailyLimit,
            @RequestParam(required = false) Integer rateLimit) {
        try {
            ApiKeyDTO dto = apiKeyService.updateApiKeyPermissions(id, ipWhitelist, dailyLimit, rateLimit);
            return ResponseEntity.ok(ApiResponse.success("更新权限成功", dto));
        } catch (Exception e) {
            log.error("更新API密钥权限失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));
        }
    }

    @PostMapping("/{id}/rotate")
    public ResponseEntity<ApiResponse<ApiKeyDTO>> rotateApiKey(@PathVariable Integer id) {
        try {
            ApiKeyDTO dto = apiKeyService.rotateApiKey(id);
            return ResponseEntity.ok(ApiResponse.success("密钥轮换成功", dto));
        } catch (Exception e) {
            log.error("轮换API密钥失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "轮换失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> revokeApiKey(@PathVariable Integer id) {
        try {
            boolean result = apiKeyService.revokeApiKey(id);
            if (result) {
                return ResponseEntity.ok(ApiResponse.success("撤销密钥成功", true));
            } else {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "API密钥不存在"));
            }
        } catch (Exception e) {
            log.error("撤销API密钥失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "撤销失败：" + e.getMessage()));
        }
    }

    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<Boolean>> validateApiKey(
            @RequestParam String accessKey,
            @RequestParam String secretKey) {
        boolean valid = apiKeyService.validateApiKey(accessKey, secretKey);
        if (valid) {
            return ResponseEntity.ok(ApiResponse.success("密钥验证通过", true));
        } else {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error(401, "密钥验证失败"));
        }
    }
}
