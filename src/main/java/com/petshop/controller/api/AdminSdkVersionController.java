package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.SdkVersionDTO;
import com.petshop.service.api.SdkVersionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 平台端：SDK 版本管理控制器
 */
@RestController
@RequestMapping("/api/v1/admin/sdk-versions")
@RequiredArgsConstructor
@Tag(name = "平台端-SDK 版本管理", description = "平台端 SDK 版本发布和管理接口")
public class AdminSdkVersionController {

    private final SdkVersionService sdkVersionService;

    @PostMapping
    @Operation(summary = "发布 SDK 版本", description = "发布新的 SDK 版本")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> publishVersion(
            @Parameter(description = "SDK 名称", required = true) @RequestParam String sdkName,
            @Parameter(description = "版本号", required = true) @RequestParam String version,
            @Parameter(description = "编程语言", required = true) @RequestParam String language,
            @Parameter(description = "下载地址") @RequestParam(required = false) String downloadUrl,
            @Parameter(description = "文档地址") @RequestParam(required = false) String docUrl,
            @Parameter(description = "更新日志") @RequestParam(required = false) String changelog) {
        
        SdkVersionDTO dto = sdkVersionService.publishVersion(sdkName, version, language, downloadUrl, docUrl, changelog);
        return ResponseEntity.ok(ApiResponse.success("版本发布成功", dto));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取版本详情", description = "根据版本 ID 获取详细信息")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> getVersion(
            @Parameter(description = "版本 ID", required = true) @PathVariable Integer id) {
        
        SdkVersionDTO dto = sdkVersionService.getVersionById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/latest")
    @Operation(summary = "获取最新版本", description = "获取指定语言的最新 SDK 版本")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> getLatestVersion(
            @Parameter(description = "编程语言", required = true) @RequestParam String language) {
        
        SdkVersionDTO dto = sdkVersionService.getLatestVersion(language);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/language/{language}")
    @Operation(summary = "获取所有版本", description = "获取指定语言的所有 SDK 版本")
    public ResponseEntity<ApiResponse<List<SdkVersionDTO>>> getVersionsByLanguage(
            @Parameter(description = "编程语言", required = true) @PathVariable String language) {
        
        List<SdkVersionDTO> versions = sdkVersionService.getVersionsByLanguage(language);
        return ResponseEntity.ok(ApiResponse.success(versions));
    }

    @PutMapping("/{id}/latest")
    @Operation(summary = "标记为最新版本", description = "将指定版本标记为最新版本")
    public ResponseEntity<ApiResponse<Boolean>> markAsLatest(
            @Parameter(description = "版本 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "编程语言", required = true) @RequestParam String language) {
        
        boolean result = sdkVersionService.markAsLatest(language, id);
        return ResponseEntity.ok(ApiResponse.success("标记成功", result));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "弃用版本", description = "弃用指定的 SDK 版本")
    public ResponseEntity<ApiResponse<Boolean>> deprecateVersion(
            @Parameter(description = "版本 ID", required = true) @PathVariable Integer id) {
        
        boolean result = sdkVersionService.deprecateVersion(id);
        return ResponseEntity.ok(ApiResponse.success("弃用成功", result));
    }
}
