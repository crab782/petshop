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
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Tag(name = "隐私配置管理", description = "隐私配置和同意管理 API")
@RestController
@RequestMapping("/api/admin/operations/privacy-configs")
@Validated
public class PrivacyConfigController {

    private final PrivacyConfigService privacyConfigService;

    public PrivacyConfigController(PrivacyConfigService privacyConfigService) {
        this.privacyConfigService = privacyConfigService;
    }

    @Operation(summary = "获取隐私配置列表", description = "获取所有隐私配置列表")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PrivacyConfigDTO>>> getAllConfigs() {
        try {
            List<PrivacyConfigDTO> configs = privacyConfigService.getAllConfigs();
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置列表成功", configs));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据 ID 获取隐私配置", description = "根据配置 ID 获取详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> getConfigById(
            @Parameter(description = "配置 ID", example = "1") @PathVariable Integer id) {
        try {
            PrivacyConfigDTO config = privacyConfigService.getConfigById(id);
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置详情成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建隐私配置", description = "添加新的隐私配置")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> createConfig(
            @Parameter(description = "隐私配置信息") @Valid @RequestBody PrivacyConfigDTO dto) {
        try {
            PrivacyConfigDTO config = privacyConfigService.createConfig(dto);
            return ResponseEntity.ok(ApiResponse.success("隐私配置创建成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建隐私配置失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新隐私配置", description = "更新隐私配置信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> updateConfig(
            @Parameter(description = "配置 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "隐私配置信息") @Valid @RequestBody PrivacyConfigDTO dto) {
        try {
            PrivacyConfigDTO config = privacyConfigService.updateConfig(id, dto);
            return ResponseEntity.ok(ApiResponse.success("隐私配置更新成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新隐私配置失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除隐私配置", description = "删除指定的隐私配置")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteConfig(
            @Parameter(description = "配置 ID", example = "1") @PathVariable Integer id) {
        try {
            privacyConfigService.deleteConfig(id);
            return ResponseEntity.ok(ApiResponse.success("隐私配置删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除隐私配置失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据类型获取隐私配置", description = "根据配置类型获取隐私配置列表")
    @GetMapping("/type/{configType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PrivacyConfigDTO>>> getConfigsByType(
            @Parameter(description = "配置类型", example = "USER_DATA") @PathVariable String configType) {
        try {
            List<PrivacyConfigDTO> configs = privacyConfigService.getConfigsByType(configType);
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置列表成功", configs));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "根据 Key 获取隐私配置", description = "根据配置 Key 获取详细信息")
    @GetMapping("/key/{configKey}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PrivacyConfigDTO>> getConfigByKey(
            @Parameter(description = "配置 Key", example = "privacy.policy") @PathVariable String configKey) {
        try {
            PrivacyConfigDTO config = privacyConfigService.getConfigByKey(configKey);
            return ResponseEntity.ok(ApiResponse.success("获取隐私配置详情成功", config));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取隐私配置详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除隐私配置", description = "批量删除隐私配置")
    @DeleteMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeleteConfigs(
            @Parameter(description = "配置 ID 列表") @RequestBody List<Integer> ids) {
        try {
            privacyConfigService.batchDeleteConfigs(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除隐私配置成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除隐私配置失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "保存用户同意", description = "保存用户对隐私政策的同意")
    @PostMapping("/consents")
    public ResponseEntity<ApiResponse<Void>> saveConsent(
            @Parameter(description = "同意信息") @Valid @RequestBody ConsentDTO dto) {
        try {
            privacyConfigService.saveConsent(dto);
            return ResponseEntity.ok(ApiResponse.success("保存同意成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "保存同意失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取用户的同意记录", description = "获取指定用户的所有同意记录")
    @GetMapping("/consents/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ConsentDTO>>> getUserConsents(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        try {
            List<ConsentDTO> consents = privacyConfigService.getUserConsents(userId);
            return ResponseEntity.ok(ApiResponse.success("获取用户同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取用户同意记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取所有同意记录", description = "获取所有用户的同意记录")
    @GetMapping("/consents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ConsentDTO>>> getAllConsents() {
        try {
            List<ConsentDTO> consents = privacyConfigService.getAllConsents();
            return ResponseEntity.ok(ApiResponse.success("获取所有同意记录成功", consents));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "获取所有同意记录失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "撤回同意", description = "撤回已同意的隐私政策")
    @PostMapping("/consents/{id}/withdraw")
    public ResponseEntity<ApiResponse<Void>> withdrawConsent(
            @Parameter(description = "同意记录 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "撤回原因") @RequestParam String reason) {
        try {
            privacyConfigService.withdrawConsent(id, reason);
            return ResponseEntity.ok(ApiResponse.success("撤回同意成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "撤回同意失败：" + e.getMessage()));
        }
    }
}
