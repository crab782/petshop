package com.petshop.controller.api;

import com.petshop.dto.*;
import com.petshop.entity.MerchantUser;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.MerchantUserService;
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
@RequestMapping("/api/merchant/staff")
@Tag(name = "商家员工管理", description = "商家员工账号管理相关接口")
@Slf4j
public class MerchantStaffController {

    @Autowired
    private MerchantUserService merchantUserService;

    @Operation(summary = "获取员工列表", description = "获取当前商家的所有员工账号")
    @GetMapping
    @RequirePermission(value = {"staff:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<StaffDTO>>> getStaffList() {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取员工列表：merchantId={}", userDetails.getMerchantId());

            List<MerchantUser> staffList = merchantUserService.findByMerchantId(userDetails.getMerchantId());
            List<StaffDTO> staffDTOs = staffList.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(ApiResponse.success(staffDTOs));
        } catch (Exception e) {
            log.error("获取员工列表失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取员工列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取员工详情", description = "根据员工 ID 获取详细信息")
    @GetMapping("/{id}")
    @RequirePermission(value = {"staff:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<StaffDTO>> getStaffDetail(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("获取员工详情：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantUser staff = merchantUserService.findById(id);
            if (staff == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }

            if (!staff.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权访问其他商家的员工信息"));
            }

            return ResponseEntity.ok(ApiResponse.success(convertToDTO(staff)));
        } catch (Exception e) {
            log.error("获取员工详情失败：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取员工详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建员工账号", description = "店主创建新的员工账号")
    @PostMapping
    @RequirePermission(value = {"staff:create"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> createStaff(
            @RequestBody @Validated StaffCreateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("创建员工账号：phone={}, merchantId={}", request.getPhone(), userDetails.getMerchantId());

            if (!request.getPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "两次输入的密码不一致"));
            }

            MerchantUser staff = new MerchantUser();
            staff.setMerchantId(userDetails.getMerchantId());
            staff.setPhone(request.getPhone());
            staff.setEmail(request.getEmail());
            staff.setUsername(request.getUsername());
            staff.setRealName(request.getRealName());
            staff.setRole(request.getRole() != null ? request.getRole() : "staff");

            MerchantUser createdStaff = merchantUserService.registerEmployee(staff, request.getPassword());

            Map<String, Object> response = new HashMap<>();
            response.put("id", createdStaff.getId());
            response.put("username", createdStaff.getUsername());
            response.put("phone", createdStaff.getPhone());
            response.put("email", createdStaff.getEmail());
            response.put("role", createdStaff.getRole());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("员工账号创建成功", response));
        } catch (RuntimeException e) {
            log.error("创建员工账号失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建员工账号异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建员工账号失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改员工信息", description = "修改员工的基本信息")
    @PutMapping("/{id}")
    @RequirePermission(value = {"staff:edit"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<StaffDTO>> updateStaff(
            @PathVariable Integer id,
            @RequestBody @Validated StaffUpdateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("修改员工信息：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantUser staff = merchantUserService.findById(id);
            if (staff == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }

            if (!staff.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的员工信息"));
            }

            if (request.getPhone() != null) {
                staff.setPhone(request.getPhone());
            }
            if (request.getEmail() != null) {
                staff.setEmail(request.getEmail());
            }
            if (request.getUsername() != null) {
                staff.setUsername(request.getUsername());
            }
            if (request.getRealName() != null) {
                staff.setRealName(request.getRealName());
            }
            if (request.getAvatar() != null) {
                staff.setAvatar(request.getAvatar());
            }

            MerchantUser updatedStaff = merchantUserService.updateEmployee(staff);

            return ResponseEntity.ok(ApiResponse.success("员工信息修改成功", convertToDTO(updatedStaff)));
        } catch (RuntimeException e) {
            log.error("修改员工信息失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("修改员工信息异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "修改员工信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除员工账号", description = "删除指定的员工账号")
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"staff:delete"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> deleteStaff(@PathVariable Integer id) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("删除员工账号：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantUser staff = merchantUserService.findById(id);
            if (staff == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }

            if (!staff.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权删除其他商家的员工账号"));
            }

            if ("owner".equals(staff.getRole())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "不能删除店主账号"));
            }

            merchantUserService.deleteEmployee(id);

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("员工账号删除成功", response));
        } catch (RuntimeException e) {
            log.error("删除员工账号失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("删除员工账号异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除员工账号失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改员工角色", description = "修改员工的角色权限")
    @PutMapping("/{id}/role")
    @RequirePermission(value = {"staff:edit"}, roles = {"owner"})
    public ResponseEntity<ApiResponse<StaffDTO>> updateStaffRole(
            @PathVariable Integer id,
            @RequestBody @Validated StaffRoleUpdateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("修改员工角色：id={}, role={}, merchantId={}", id, request.getRole(), userDetails.getMerchantId());

            MerchantUser staff = merchantUserService.findById(id);
            if (staff == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }

            if (!staff.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的员工角色"));
            }

            if ("owner".equals(staff.getRole()) && !"owner".equals(request.getRole())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "不能修改店主的角色"));
            }

            MerchantUser updatedStaff = merchantUserService.updateRole(id, request.getRole());

            return ResponseEntity.ok(ApiResponse.success("员工角色修改成功", convertToDTO(updatedStaff)));
        } catch (RuntimeException e) {
            log.error("修改员工角色失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("修改员工角色异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "修改员工角色失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改员工状态", description = "修改员工的启用/禁用状态")
    @PutMapping("/{id}/status")
    @RequirePermission(value = {"staff:edit"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<StaffDTO>> updateStaffStatus(
            @PathVariable Integer id,
            @RequestBody @Validated StaffStatusUpdateRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("修改员工状态：id={}, status={}, merchantId={}", id, request.getStatus(), userDetails.getMerchantId());

            MerchantUser staff = merchantUserService.findById(id);
            if (staff == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }

            if (!staff.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的员工状态"));
            }

            if ("owner".equals(staff.getRole()) && "inactive".equals(request.getStatus())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "不能禁用店主账号"));
            }

            MerchantUser updatedStaff = merchantUserService.updateStatus(id, request.getStatus());

            return ResponseEntity.ok(ApiResponse.success("员工状态修改成功", convertToDTO(updatedStaff)));
        } catch (RuntimeException e) {
            log.error("修改员工状态失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("修改员工状态异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "修改员工状态失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改员工密码", description = "修改员工的登录密码")
    @PutMapping("/{id}/password")
    @RequirePermission(value = {"staff:edit"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> updateStaffPassword(
            @PathVariable Integer id,
            @RequestBody @Validated StaffPasswordChangeRequest request) {
        try {
            MerchantUserDetails userDetails = getCurrentUser();
            log.info("修改员工密码：id={}, merchantId={}", id, userDetails.getMerchantId());

            MerchantUser staff = merchantUserService.findById(id);
            if (staff == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }

            if (!staff.getMerchantId().equals(userDetails.getMerchantId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权修改其他商家的员工密码"));
            }

            if (!request.getNewPassword().equals(request.getConfirmNewPassword())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "两次输入的新密码不一致"));
            }

            merchantUserService.changePassword(id, request.getOldPassword(), request.getNewPassword());

            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(ApiResponse.success("密码修改成功", response));
        } catch (RuntimeException e) {
            log.error("修改员工密码失败：{}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("修改员工密码异常：{}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "修改员工密码失败：" + e.getMessage()));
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

    private StaffDTO convertToDTO(MerchantUser staff) {
        StaffDTO dto = new StaffDTO();
        dto.setId(staff.getId());
        dto.setMerchantId(staff.getMerchantId());
        dto.setUsername(staff.getUsername());
        dto.setPhone(staff.getPhone());
        dto.setEmail(staff.getEmail());
        dto.setRole(staff.getRole());
        dto.setStatus(staff.getStatus());
        dto.setAvatar(staff.getAvatar());
        dto.setRealName(staff.getRealName());
        dto.setCreatedAt(staff.getCreatedAt());
        dto.setUpdatedAt(staff.getUpdatedAt());
        return dto;
    }
}
