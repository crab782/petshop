package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ConsentDTO;
import com.petshop.dto.PrivacyConfigDTO;
import com.petshop.service.PrivacyConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "隐私配置管理", description = "隐私配置和同意管理 API")
@RestController
@RequestMapping("/api/admin/operations")
public class PrivacyConfigController {

    private final PrivacyConfigService privacyConfigService;

    public PrivacyConfigController(PrivacyConfigService privacyConfigService) {
        this.privacyConfigService = privacyConfigService;
    }

    @Operation(summary = "获取所有隐私配置")
    @GetMapping("/privacy-configs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PrivacyConfigDTO>>> getAllConfigs() {
        List<PrivacyConfigDTO> configs = privacyConfigService.getAllConfigs();
        return ResponseEntity.ok(ApiResponse.success(configs));
    }

    @Operation(summary = "根据 ID 获取隐私配置")
    @GetMapping("/privacy-configs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> getConfigById(
            @Parameter(description = "配置 ID") @PathVariable Integer id) {
        PrivacyConfigDTO config = privacyConfigService.getConfigById(id);
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @Operation(summary = "创建隐私配置")
    @PostMapping("/privacy-configs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> createConfig(
            @Parameter(description = "隐私配置信息") @RequestBody PrivacyConfigDTO dto) {
        PrivacyConfigDTO config = privacyConfigService.createConfig(dto);
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @Operation(summary = "更新隐私配置")
    @PutMapping("/privacy-configs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> updateConfig(
            @Parameter(description = "配置 ID") @PathVariable Integer id,
            @Parameter(description = "隐私配置信息") @RequestBody PrivacyConfigDTO dto) {
        PrivacyConfigDTO config = privacyConfigService.updateConfig(id, dto);
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @Operation(summary = "删除隐私配置")
    @DeleteMapping("/privacy-configs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteConfig(
            @Parameter(description = "配置 ID") @PathVariable Integer id) {
        privacyConfigService.deleteConfig(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "根据类型获取隐私配置")
    @GetMapping("/privacy-configs/type/{configType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PrivacyConfigDTO>>> getConfigsByType(
            @Parameter(description = "配置类型") @PathVariable String configType) {
        List<PrivacyConfigDTO> configs = privacyConfigService.getConfigsByType(configType);
        return ResponseEntity.ok(ApiResponse.success(configs));
    }

    @Operation(summary = "根据 Key 获取隐私配置")
    @GetMapping("/privacy-configs/key/{configKey}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> getConfigByKey(
            @Parameter(description = "配置 Key") @PathVariable String configKey) {
        PrivacyConfigDTO config = privacyConfigService.getConfigByKey(configKey);
        return ResponseEntity.ok(ApiResponse.success(config));
    }

    @Operation(summary = "保存用户同意")
    @PostMapping("/privacy-consents")
    public ResponseEntity<ApiResponse<Void>> saveConsent(
            @Parameter(description = "同意信息") @RequestBody ConsentDTO dto) {
        privacyConfigService.saveConsent(dto);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "获取用户的同意记录")
    @GetMapping("/privacy-consents/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ConsentDTO>>> getUserConsents(
            @Parameter(description = "用户 ID") @PathVariable Integer userId) {
        List<ConsentDTO> consents = privacyConfigService.getUserConsents(userId);
        return ResponseEntity.ok(ApiResponse.success(consents));
    }

    @Operation(summary = "获取所有同意记录")
    @GetMapping("/privacy-consents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ConsentDTO>>> getAllConsents() {
        List<ConsentDTO> consents = privacyConfigService.getAllConsents();
        return ResponseEntity.ok(ApiResponse.success(consents));
    }

    @Operation(summary = "撤回同意")
    @PostMapping("/privacy-consents/{id}/withdraw")
    public ResponseEntity<ApiResponse<Void>> withdrawConsent(
            @Parameter(description = "同意记录 ID") @PathVariable Integer id,
            @Parameter(description = "撤回原因") @RequestParam String reason) {
        privacyConfigService.withdrawConsent(id, reason);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
