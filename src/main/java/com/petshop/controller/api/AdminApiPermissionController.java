package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.api.ApiPermission;
import com.petshop.service.api.ApiPermissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 平台端：API 权限管理控制器
 */
@RestController
@RequestMapping("/api/v1/admin/api-permissions")
@RequiredArgsConstructor
@Tag(name = "平台端-API 权限管理", description = "平台端 API 权限配置和管理接口")
public class AdminApiPermissionController {

    private final ApiPermissionService apiPermissionService;

    @GetMapping("/app/{appId}")
    @Operation(summary = "获取应用权限列表", description = "获取指定应用的所有 API 权限")
    public ResponseEntity<ApiResponse<List<ApiPermission>>> getPermissionsByAppId(
            @Parameter(description = "应用 ID", required = true) @PathVariable Integer appId) {
        
        List<ApiPermission> permissions = apiPermissionService.getPermissionsByAppId(appId);
        return ResponseEntity.ok(ApiResponse.success(permissions));
    }

    @PostMapping
    @Operation(summary = "授予权限", description = "为应用授予 API 访问权限")
    public ResponseEntity<ApiResponse<ApiPermission>> grantPermission(
            @Parameter(description = "应用 ID", required = true) @RequestParam Integer appId,
            @Parameter(description = "API 路径", required = true) @RequestParam String apiPath,
            @Parameter(description = "API 名称", required = true) @RequestParam String apiName,
            @Parameter(description = "权限类型", required = true) 
            @RequestParam(defaultValue = "read") String permissionType) {
        
        ApiPermission permission = apiPermissionService.grantPermission(appId, apiPath, apiName, permissionType);
        return ResponseEntity.ok(ApiResponse.success("权限授予成功", permission));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "撤销权限", description = "撤销应用的 API 访问权限")
    public ResponseEntity<ApiResponse<Boolean>> revokePermission(
            @Parameter(description = "权限 ID", required = true) @PathVariable Integer id) {
        
        boolean result = apiPermissionService.revokePermission(id);
        return ResponseEntity.ok(ApiResponse.success("权限撤销成功", result));
    }

    @GetMapping("/check")
    @Operation(summary = "检查权限", description = "检查应用是否有指定 API 的访问权限")
    public ResponseEntity<ApiResponse<Boolean>> checkPermission(
            @Parameter(description = "应用 ID", required = true) @RequestParam Integer appId,
            @Parameter(description = "API 路径", required = true) @RequestParam String apiPath) {
        
        boolean hasPermission = apiPermissionService.hasPermission(appId, apiPath);
        return ResponseEntity.ok(ApiResponse.success(hasPermission));
    }
}
