package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.PermissionDTO;
import com.petshop.entity.MerchantPermission;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.MerchantPermissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/merchant/permissions")
@Tag(name = "商家权限管理", description = "商家权限定义相关接口")
@Slf4j
public class MerchantPermissionController {

    @Autowired
    private MerchantPermissionService merchantPermissionService;

    @Operation(summary = "获取所有权限定义", description = "获取系统预定义的所有权限")
    @GetMapping
    @RequirePermission(value = {"role:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<PermissionDTO>>> getAllPermissions() {
        try {
            log.info("获取所有权限定义");

            List<MerchantPermission> permissions = merchantPermissionService.getAllPermissions();
            List<PermissionDTO> permissionDTOs = permissions.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ApiResponse.success(permissionDTOs));
        } catch (Exception e) {
            log.error("获取所有权限定义失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取所有权限定义失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取系统权限列表", description = "获取系统预定义的权限列表，用于前端权限选择器")
    @GetMapping("/system")
    public ResponseEntity<ApiResponse<List<PermissionDTO>>> getSystemPermissions() {
        try {
            log.info("获取系统权限列表");

            List<MerchantPermission> permissions = merchantPermissionService.getAllPermissions();
            List<PermissionDTO> permissionDTOs = permissions.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ApiResponse.success(permissionDTOs));
        } catch (Exception e) {
            log.error("获取系统权限列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取系统权限列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "按模块获取权限", description = "获取指定模块的权限定义")
    @GetMapping("/module")
    @RequirePermission(value = {"role:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<PermissionDTO>>> getPermissionsByModule(
            @RequestParam String module) {
        try {
            log.info("按模块获取权限：module={}", module);

            List<MerchantPermission> permissions = merchantPermissionService.getAllPermissions();
            List<PermissionDTO> permissionDTOs = permissions.stream()
                    .filter(p -> module.equals(p.getModule()))
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ApiResponse.success(permissionDTOs));
        } catch (Exception e) {
            log.error("按模块获取权限失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "按模块获取权限失败：" + e.getMessage()));
        }
    }

    private PermissionDTO convertToDTO(MerchantPermission permission) {
        PermissionDTO dto = new PermissionDTO();
        dto.setId(permission.getId());
        dto.setPermissionCode(permission.getPermissionCode());
        dto.setPermissionName(permission.getPermissionName());
        dto.setModule(permission.getModule());
        dto.setAction(permission.getAction());
        dto.setDescription(permission.getDescription());
        return dto;
    }
}
