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


    @Operation(summary = "获取运营人员详情", description = "根据 ID 获取运营人员详细信息")
    @GetMapping("/{id}")
    @RequirePermission(value = {"operation:user:view"})
    public ResponseEntity<ApiResponse<OperationUserDTO>> getUserDetail(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id) {
        OperationUser user = operationUserService.findById(id);
        if (user == null) {
            return ResponseEntity.ok(ApiResponse.success("用户不存在", null));
        }
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success(dto));
    }





    @Operation(summary = "获取当前登录用户信息", description = "获取当前登录的运营人员信息")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<OperationUserDTO>> getCurrentUser() {
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.findById(currentAdminId);
        
        if (user == null) {
            return ResponseEntity.ok(ApiResponse.success("用户不存在", null));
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
