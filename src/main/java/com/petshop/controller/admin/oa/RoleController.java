package com.petshop.controller.admin.oa;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Permission;
import com.petshop.entity.Role;
import com.petshop.service.RoleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端角色权限管理控制器
 * 提供角色管理、权限管理、角色权限分配等功能
 */
@Tag(name = "平台端角色权限管理", description = "平台端 OA 角色权限管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/role")
@PreAuthorize("hasRole('ADMIN')")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    // ==================== 角色管理接口 ====================

    /**
     * 创建角色
     *
     * @param request 角色创建请求
     * @return 角色 ID
     */
    @Operation(summary = "创建角色", description = "创建新的角色，包含角色名称、描述和权限列表")
    @PostMapping
    public ResponseEntity<ApiResponse<Integer>> createRole(
            @Valid @RequestBody @Parameter(description = "角色创建请求") Map<String, Object> request) {
        String name = (String) request.get("name");
        String description = (String) request.get("description");
        @SuppressWarnings("unchecked")
        List<Integer> permissionIds = (List<Integer>) request.get("permissionIds");
        
        Role role = roleService.createRole(name, description, permissionIds);
        return ResponseEntity.ok(ApiResponse.success(role.getId(), "角色创建成功"));
    }

    /**
     * 更新角色
     *
     * @param id 角色 ID
     * @param request 角色更新请求
     * @return 更新后的角色信息
     */
    @Operation(summary = "更新角色", description = "更新角色信息，包括角色名称、描述和权限列表")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Role>> updateRole(
            @PathVariable @Parameter(description = "角色 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "角色更新请求") Map<String, Object> request) {
        String name = (String) request.get("name");
        String description = (String) request.get("description");
        @SuppressWarnings("unchecked")
        List<Integer> permissionIds = (List<Integer>) request.get("permissionIds");
        
        Role role = roleService.updateRole(id, name, description, permissionIds);
        if (role == null) {
            return ResponseEntity.ok(ApiResponse.success(null, "角色不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(role));
    }

    /**
     * 删除角色
     *
     * @param id 角色 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除角色", description = "删除角色")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteRole(
            @PathVariable @Parameter(description = "角色 ID") Integer id) {
        roleService.deleteRole(id);
        return ResponseEntity.ok(ApiResponse.success(true, "角色删除成功"));
    }

    /**
     * 获取角色详情
     *
     * @param id 角色 ID
     * @return 角色详情
     */
    @Operation(summary = "获取角色详情", description = "根据角色 ID 获取角色详细信息，包含权限列表")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Role>> getRoleDetail(
            @PathVariable @Parameter(description = "角色 ID") Integer id) {
        Role role = roleService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(role));
    }

    /**
     * 获取角色列表
     *
     * @param page 页码（可选，默认 0）
     * @param pageSize 每页大小（可选，默认 10）
     * @return 角色列表
     */
    @Operation(summary = "获取角色列表", description = "获取角色列表，支持分页")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRoleList(
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<Role> rolePage = roleService.getRoles(page, pageSize);
        
        Map<String, Object> result = new HashMap<>();
        result.put("content", rolePage.getRecords());
        result.put("totalElements", rolePage.getTotal());
        result.put("totalPages", rolePage.getPages());
        result.put("number", page);
        result.put("size", pageSize);
        result.put("hasNext", page < rolePage.getPages() - 1);
        result.put("hasPrevious", page > 0);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 批量删除角色
     *
     * @param ids 角色 ID 列表
     * @return 成功删除的数量
     */
    @Operation(summary = "批量删除角色", description = "批量删除多个角色")
    @DeleteMapping("/batch-delete")
    public ResponseEntity<ApiResponse<Integer>> batchDeleteRoles(
            @RequestBody @Parameter(description = "角色 ID 列表", required = true) List<Integer> ids) {
        int count = roleService.batchDeleteRoles(ids);
        return ResponseEntity.ok(ApiResponse.success(count, "批量删除成功"));
    }

    // ==================== 权限管理接口 ====================

    /**
     * 获取所有权限列表
     *
     * @return 权限列表
     */
    @Operation(summary = "获取所有权限", description = "获取系统所有权限列表")
    @GetMapping("/permissions")
    public ResponseEntity<ApiResponse<List<Permission>>> getAllPermissions() {
        List<Permission> permissions = roleService.getAllPermissions();
        return ResponseEntity.ok(ApiResponse.success(permissions));
    }

    /**
     * 创建权限
     *
     * @param permission 权限信息
     * @return 权限 ID
     */
    @Operation(summary = "创建权限", description = "创建新的权限，包含权限名称、编码、描述")
    @PostMapping("/permission")
    public ResponseEntity<ApiResponse<Integer>> createPermission(
            @Valid @RequestBody @Parameter(description = "权限信息") Permission permission) {
        permission.setCreatedAt(java.time.LocalDateTime.now());
        com.petshop.mapper.PermissionMapper permissionMapper = 
            new com.petshop.mapper.PermissionMapper() {};
        permissionMapper.insert(permission);
        return ResponseEntity.ok(ApiResponse.success(permission.getId(), "权限创建成功"));
    }

    /**
     * 更新权限
     *
     * @param id 权限 ID
     * @param permission 权限信息
     * @return 是否更新成功
     */
    @Operation(summary = "更新权限", description = "更新权限信息")
    @PutMapping("/permission/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updatePermission(
            @PathVariable @Parameter(description = "权限 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "权限信息") Permission permission) {
        com.petshop.mapper.PermissionMapper permissionMapper = 
            new com.petshop.mapper.PermissionMapper() {};
        Permission existing = permissionMapper.selectById(id);
        if (existing == null) {
            return ResponseEntity.ok(ApiResponse.success(false, "权限不存在"));
        }
        permission.setId(id);
        int result = permissionMapper.updateById(permission);
        return ResponseEntity.ok(ApiResponse.success(result > 0, "权限更新成功"));
    }

    /**
     * 删除权限
     *
     * @param id 权限 ID
     * @return 是否删除成功
     */
    @Operation(summary = "删除权限", description = "删除权限")
    @DeleteMapping("/permission/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deletePermission(
            @PathVariable @Parameter(description = "权限 ID") Integer id) {
        com.petshop.mapper.PermissionMapper permissionMapper = 
            new com.petshop.mapper.PermissionMapper() {};
        int result = permissionMapper.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success(result > 0, "权限删除成功"));
    }

    // ==================== 角色统计接口 ====================

    /**
     * 获取角色统计信息
     *
     * @return 角色统计信息
     */
    @Operation(summary = "获取角色统计", description = "获取角色统计数据，包括总角色数、权限数量等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRoleStats() {
        Map<String, Object> stats = new HashMap<>();
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<Role> rolePage = roleService.getRoles(0, 1000);
        stats.put("totalRoles", rolePage.getTotal());
        stats.put("totalPermissions", roleService.getAllPermissions().size());
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
