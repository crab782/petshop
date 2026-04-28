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
 * 开发者端：SDK 下载控制器
 */
@RestController
@RequestMapping("/api/v1/developer/sdk")
@RequiredArgsConstructor
@Tag(name = "开发者端-SDK 下载", description = "开发者 SDK 版本查询和下载接口")
public class DeveloperSdkController {

    private final SdkVersionService sdkVersionService;

    @GetMapping("/latest")
    @Operation(summary = "获取最新版本", description = "获取指定编程语言的最新 SDK 版本")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> getLatestVersion(
            @Parameter(description = "编程语言", required = true) @RequestParam String language) {
        
        SdkVersionDTO dto = sdkVersionService.getLatestVersion(language);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "未找到该语言的 SDK 版本"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/versions")
    @Operation(summary = "获取所有版本", description = "获取指定编程语言的所有 SDK 版本")
    public ResponseEntity<ApiResponse<List<SdkVersionDTO>>> getVersions(
            @Parameter(description = "编程语言", required = true) @RequestParam String language) {
        
        List<SdkVersionDTO> versions = sdkVersionService.getVersionsByLanguage(language);
        return ResponseEntity.ok(ApiResponse.success(versions));
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取版本详情", description = "根据版本 ID 获取 SDK 版本详细信息")
    public ResponseEntity<ApiResponse<SdkVersionDTO>> getVersion(
            @Parameter(description = "版本 ID", required = true) @PathVariable Integer id) {
        
        SdkVersionDTO dto = sdkVersionService.getVersionById(id);
        if (dto == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "版本不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @PostMapping("/{id}/download")
    @Operation(summary = "记录下载", description = "记录 SDK 版本下载次数")
    public ResponseEntity<ApiResponse<Boolean>> recordDownload(
            @Parameter(description = "版本 ID", required = true) @PathVariable Integer id) {
        
        boolean result = sdkVersionService.incrementDownloadCount(id);
        return ResponseEntity.ok(ApiResponse.success("下载已记录", result));
    }
}
