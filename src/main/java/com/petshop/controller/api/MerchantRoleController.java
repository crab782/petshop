package com.petshop.controller.api;

import com.petshop.dto.*;
import com.petshop.entity.MerchantPermission;
import com.petshop.entity.MerchantRole;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.MerchantPermissionService;
import com.petshop.service.MerchantRoleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/merchant/roles")
@Tag(name = "商家角色管理", description = "商家角色权限管理相关接口")
@Slf4j
public class MerchantRoleController {

    @Autowired
    private MerchantRoleService merchantRoleService;

    @Autowired
    private MerchantPermissionService merchantPermissionService;

    @Operation(summary = "获取角色列表", description = "获取当前商家的所有角色")
    @GetMapping
    @RequirePermission(value = {"role:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<RoleDTO>>> getRoleList() {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取角色列表：merchantId={}", userDetails.getMerchantId());

            List<MerchantRole> roleList = merchantRoleService.getRolesByMerchantId(userDetails.getMerchantId());
            List<RoleDTO> roleDTOs = roleList.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ApiResponse.success(roleDTOs));
        } catch (Exception e) {
            log.error("获取角色列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取角色列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取角色详情", description = "根据角色 ID 获取详细信息及权限")
    @GetMapping("/{id}")
    @RequirePermission(value = {"role:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<RoleDTO>> getRoleDetail(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取角色详情：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantRole role = merchantRoleService.getRoleByIdWithPermissions(id);
            if (role == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "角色不存在"));
            }

            if (!role.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权访问其他商家的角色信息"));
            }

            return ResponseEntity.ok(ApiResponse.success(convertToDTO(role)));
        } catch (Exception e) {
            log.error("获取角色详情失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取角色详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建角色", description = "创建新的商家角色")
    @PostMapping
    @RequirePermission(value = {"role:create"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createRole(
            @RequestBody @Validated RoleCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("创建角色：merchantId={}, name={}", userDetails.getMerchantId(), request.getName());

            MerchantRole role = new MerchantRole();
            role.setMerchantId(userDetails.getMerchantId());
            role.setName(request.getName());
            role.setDescription(request.getDescription());

            MerchantRole createdRole = merchantRoleService.createRole(role);

            if (request.getPermissionCodes() != null && !request.getPermissionCodes().isEmpty()) {
                merchantRoleService.assignPermissions(createdRole.getId(), request.getPermissionCodes());
            }

            Map<String, Object> response = new HashMap<>();
            response.put("id", createdRole.getId());
            response.put("name", createdRole.getName());
            response.put("description", createdRole.getDescription());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("角色创建成功", response));
        } catch (RuntimeException e) {
            log.error("创建角色失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建角色异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建角色失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改角色", description = "修改角色信息和权限")
    @PutMapping("/{id}")
    @RequirePermission(value = {"role:edit"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<RoleDTO>> updateRole(
            @PathVariable Integer id,
            @RequestBody @Validated RoleUpdateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("修改角色：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantRole role = merchantRoleService.getRoleById(id);
            if (role == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "角色不存在"));
            }

            if (!role.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的角色"));
            }

            if (request.getName() != null) {
                role.setName(request.getName());
            }
            if (request.getDescription() != null) {
                role.setDescription(request.getDescription());
            }

            MerchantRole updatedRole = merchantRoleService.updateRole(role);

            if (request.getPermissionCodes() != null) {
                merchantRoleService.assignPermissions(updatedRole.getId(), request.getPermissionCodes());
            }

            return ResponseEntity.ok(ApiResponse.success("角色修改成功", convertToDTO(updatedRole)));
        } catch (RuntimeException e) {
            log.error("修改角色失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("修改角色异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "修改角色失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除角色", description = "删除指定的角色")
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"role:delete"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> deleteRole(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("删除角色：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantRole role = merchantRoleService.getRoleById(id);
            if (role == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "角色不存在"));
            }

            if (!role.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权删除其他商家的角色"));
            }

            merchantRoleService.deleteRole(id);

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("角色删除成功", response));
        } catch (RuntimeException e) {
            log.error("删除角色失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("删除角色异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除角色失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "分配权限", description = "为角色分配权限")
    @PostMapping("/{id}/permissions")
    @RequirePermission(value = {"role:edit"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<RoleDTO>> assignPermissions(
            @PathVariable Integer id,
            @RequestBody @Validated RolePermissionsRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("分配权限：roleId={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantRole role = merchantRoleService.getRoleById(id);
            if (role == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "角色不存在"));
            }

            if (!role.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的角色权限"));
            }

            merchantRoleService.assignPermissions(id, request.getPermissionCodes());

            MerchantRole updatedRole = merchantRoleService.getRoleByIdWithPermissions(id);

            return ResponseEntity.ok(ApiResponse.success("权限分配成功", convertToDTO(updatedRole)));
        } catch (RuntimeException e) {
            log.error("分配权限失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("分配权限异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "分配权限失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "移除权限", description = "从角色中移除指定权限")
    @DeleteMapping("/{id}/permissions/{permissionCode}")
    @RequirePermission(value = {"role:edit"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<RoleDTO>> removePermission(
            @PathVariable Integer id,
            @PathVariable String permissionCode) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("移除权限：roleId={}, permissionCode={}, merchantId={}", 
                    id, permissionCode, userDetails.getMerchantId());

            MerchantRole role = merchantRoleService.getRoleById(id);
            if (role == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "角色不存在"));
            }

            if (!role.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的角色权限"));
            }

            merchantPermissionService.removePermissionFromRole(id, permissionCode);

            MerchantRole updatedRole = merchantRoleService.getRoleByIdWithPermissions(id);

            return ResponseEntity.ok(ApiResponse.success("权限移除成功", convertToDTO(updatedRole)));
        } catch (RuntimeException e) {
            log.error("移除权限失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("移除权限异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "移除权限失败：" + e.getMessage()));
        }
    }

    private MerchantUserDetails getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("用户未认证");
        }
        Object principal = authentication.getPrincipal();
        if (!(principal instanceof MerchantUserDetails)) {
            throw new RuntimeException("用户类型不正确");
        }
        return (MerchantUserDetails) principal;
    }

    private RoleDTO convertToDTO(MerchantRole role) {
        RoleDTO dto = new RoleDTO();
        dto.setId(role.getId());
        dto.setMerchantId(role.getMerchantId());
        dto.setName(role.getName());
        dto.setDescription(role.getDescription());
        dto.setPermissions(role.getPermissions());
        dto.setStatus(role.getStatus());
        dto.setCreatedAt(role.getCreatedAt());
        dto.setUpdatedAt(role.getUpdatedAt());
        dto.setPermissionList(role.getPermissionList());
        return dto;
    }
}
