package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.OperationUserCreateRequest;
import com.petshop.dto.OperationUserDTO;
import com.petshop.dto.OperationUserStatusUpdateRequest;
import com.petshop.dto.OperationUserUpdateRequest;
import com.petshop.entity.OperationUser;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.platform.OperationUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.BeanUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Tag(name = "平台端运营人员管理", description = "平台端运营人员管理相关接口")
@RestController
@RequestMapping("/api/admin/operation/users")
@PreAuthorize("hasRole('ADMIN')")
public class OperationUserController {

    private final OperationUserService operationUserService;

    public OperationUserController(OperationUserService operationUserService) {
        this.operationUserService = operationUserService;
    }

    @Operation(summary = "获取运营人员列表", description = "获取运营人员列表，支持关键字、部门、状态筛选和分页")
    @GetMapping
    @RequirePermission(value = {"operation:user:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUsers(
            @RequestParam(required = false) @Parameter(description = "关键字（用户名/姓名/员工编号/邮箱）") String keyword,
            @RequestParam(required = false) @Parameter(description = "部门") String department,
            @RequestParam(required = false) @Parameter(description = "状态") String status,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        var userPage = operationUserService.getUsers(keyword, department, status, page, pageSize);
        
        List<OperationUserDTO> dtoList = userPage.getRecords().stream().map(user -> {
            OperationUserDTO dto = new OperationUserDTO();
            BeanUtils.copyProperties(user, dto);
            return dto;
        }).collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("content", dtoList);
        result.put("totalElements", userPage.getTotal());
        result.put("totalPages", userPage.getPages());
        result.put("number", page);
        result.put("size", pageSize);
        result.put("hasNext", page < userPage.getPages() - 1);
        result.put("hasPrevious", page > 0);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "获取运营人员详情", description = "根据 ID 获取运营人员详细信息")
    @GetMapping("/{id}")
    @RequirePermission(value = {"operation:user:view"})
    public ResponseEntity<ApiResponse<OperationUserDTO>> getUserDetail(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id) {
        OperationUser user = operationUserService.findById(id);
        if (user == null) {
            return ResponseEntity.ok(ApiResponse.success(null, "用户不存在"));
        }
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @Operation(summary = "创建运营人员", description = "创建新的运营人员")
    @PostMapping
    @RequirePermission(value = {"operation:user:create"})
    public ResponseEntity<ApiResponse<Integer>> createUser(
            @Valid @RequestBody @Parameter(description = "运营人员创建请求") OperationUserCreateRequest request) {
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.createUser(request, currentAdminId);
        return ResponseEntity.ok(ApiResponse.success(user.getId(), "运营人员创建成功"));
    }

    @Operation(summary = "更新运营人员", description = "更新运营人员信息")
    @PutMapping("/{id}")
    @RequirePermission(value = {"operation:user:edit"})
    public ResponseEntity<ApiResponse<OperationUserDTO>> updateUser(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "运营人员更新请求") OperationUserUpdateRequest request) {
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.updateUser(id, request, currentAdminId);
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success(dto, "运营人员更新成功"));
    }

    @Operation(summary = "删除运营人员", description = "删除运营人员")
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"operation:user:delete"})
    public ResponseEntity<ApiResponse<Boolean>> deleteUser(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id) {
        operationUserService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success(true, "运营人员删除成功"));
    }

    @Operation(summary = "更新运营人员状态", description = "更新运营人员状态（active/inactive/resigned）")
    @PutMapping("/{id}/status")
    @RequirePermission(value = {"operation:user:edit"})
    public ResponseEntity<ApiResponse<OperationUserDTO>> updateUserStatus(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "状态更新请求") OperationUserStatusUpdateRequest request) {
        OperationUser user = operationUserService.updateUserStatus(id, request.getStatus());
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success(dto, "运营人员状态更新成功"));
    }

    @Operation(summary = "获取当前登录用户信息", description = "获取当前登录的运营人员信息")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<OperationUserDTO>> getCurrentUser() {
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.findById(currentAdminId);
        
        if (user == null) {
            return ResponseEntity.ok(ApiResponse.success(null, "用户不存在"));
        }
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    private Integer getCurrentAdminId() {
        // TODO: 从 SecurityContext 中获取当前登录的管理员 ID
        // 这里暂时返回 1 作为示例
        return 1;
    }
}
