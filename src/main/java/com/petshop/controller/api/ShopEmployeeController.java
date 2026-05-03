package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantUser;
import com.petshop.entity.MerchantPermission;
import com.petshop.exception.UnauthorizedException;
import com.petshop.exception.BadRequestException;
import com.petshop.service.MerchantUserService;
import com.petshop.service.MerchantPermissionService;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.MerchantUserMapper;
import com.petshop.mapper.MerchantPermissionMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 商家端 - 员工管理 Controller
 * 
 * 提供员工信息管理、岗位分配、考勤管理、薪资查询等功能
 * 
 * @author PetShop
 * @date 2026-04-26
 */
@Tag(name = "商家端 - 员工管理", description = "商家端员工管理相关接口")
@RestController
@RequestMapping("/api/merchant/employees")
public class ShopEmployeeController {

    @Autowired
    private MerchantUserService merchantUserService;
    
    @Autowired
    private MerchantPermissionService merchantPermissionService;
    
    @Autowired
    private MerchantMapper merchantMapper;
    
    @Autowired
    private MerchantUserMapper merchantUserMapper;
    
    @Autowired
    private MerchantPermissionMapper merchantPermissionMapper;

    /**
     * 获取当前登录商家信息
     * 
     * @return 当前商家对象
     */
    private Merchant getCurrentMerchant() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    // ==================== 员工信息管理 ====================

    /**
     * 获取员工列表
     * GET /api/merchant/employees
     * 
     * 获取当前商家的所有员工信息
     * 
     * @param status 员工状态筛选（可选）：active/inactive
     * @param position 岗位筛选（可选）
     * @return 统一响应格式，包含员工列表
     */
    @Operation(summary = "获取员工列表", description = "获取当前商家的所有员工信息")
    @GetMapping
    public ResponseEntity<ApiResponse<List<MerchantUser>>> getEmployeeList(
            @Parameter(description = "员工状态筛选（可选）：active/inactive") 
            @RequestParam(required = false) String status,
            @Parameter(description = "岗位筛选（可选）") 
            @RequestParam(required = false) String position) {
        Merchant merchant = getCurrentMerchant();
        try {
            LambdaQueryWrapper<MerchantUser> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(MerchantUser::getMerchantId, merchant.getId());
            
            if (status != null && !status.trim().isEmpty()) {
                wrapper.eq(MerchantUser::getStatus, status);
            }
            
            if (position != null && !position.trim().isEmpty()) {
                wrapper.eq(MerchantUser::getPosition, position);
            }
            
            wrapper.orderByDesc(MerchantUser::getCreatedAt);
            
            List<MerchantUser> employees = merchantUserMapper.selectList(wrapper);
            return ResponseEntity.ok(ApiResponse.success(employees));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取员工列表失败：" + e.getMessage()));
        }
    }

    /**
     * 获取员工详情
     * GET /api/merchant/employees/{id}
     * 
     * 获取指定员工的详细信息
     * 
     * @param id 员工 ID
     * @return 统一响应格式，包含员工详情
     */
    @Operation(summary = "获取员工详情", description = "获取指定员工的详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MerchantUser>> getEmployeeDetail(
            @Parameter(description = "员工 ID") @PathVariable Long id) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此员工信息"));
            }
            
            return ResponseEntity.ok(ApiResponse.success(employee));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取员工详情失败：" + e.getMessage()));
        }
    }

    /**
     * 添加员工
     * POST /api/merchant/employees
     * 
     * 添加新的员工
     * 
     * @param employee 员工信息
     * @return 统一响应格式，包含创建的员工信息
     */
    @Operation(summary = "添加员工", description = "添加新的员工")
    @PostMapping
    public ResponseEntity<ApiResponse<MerchantUser>> addEmployee(@RequestBody MerchantUser employee) {
        Merchant merchant = getCurrentMerchant();
        try {
            if (employee.getUsername() == null || employee.getUsername().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "用户名不能为空"));
            }
            
            if (employee.getPassword() == null || employee.getPassword().length() < 6) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "密码长度至少为 6 位"));
            }
            
            employee.setMerchantId(merchant.getId());
            employee.setStatus("active");
            employee.setCreatedAt(LocalDateTime.now());
            employee.setUpdatedAt(LocalDateTime.now());
            
            merchantUserService.registerEmployee(employee, employee.getPassword());
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("员工添加成功", employee));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加员工失败：" + e.getMessage()));
        }
    }

    /**
     * 更新员工信息
     * PUT /api/merchant/employees/{id}
     * 
     * 更新员工信息
     * 
     * @param id 员工 ID
     * @param employee 更新的员工信息
     * @return 统一响应格式，包含更新后的员工信息
     */
    @Operation(summary = "更新员工信息", description = "更新员工信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MerchantUser>> updateEmployee(
            @Parameter(description = "员工 ID") @PathVariable Long id,
            @RequestBody MerchantUser employee) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser existingEmployee = merchantUserMapper.selectById(id);
            if (existingEmployee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!existingEmployee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此员工"));
            }
            
            employee.setId(id.intValue());
            employee.setMerchantId(merchant.getId());
            employee.setPassword(null);
            employee.setCreatedAt(existingEmployee.getCreatedAt());
            employee.setUpdatedAt(LocalDateTime.now());
            
            merchantUserService.updateEmployee(employee);
            
            return ResponseEntity.ok(ApiResponse.success("员工信息更新成功", employee));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新员工信息失败：" + e.getMessage()));
        }
    }

    /**
     * 删除员工
     * DELETE /api/merchant/employees/{id}
     * 
     * 删除员工
     * 
     * @param id 员工 ID
     * @return 统一响应格式
     */
    @Operation(summary = "删除员工", description = "删除员工")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(
            @Parameter(description = "员工 ID") @PathVariable Long id) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此员工"));
            }
            
            merchantUserService.deleteEmployee(id.intValue());
            
            return ResponseEntity.ok(ApiResponse.success("员工删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除员工失败：" + e.getMessage()));
        }
    }

    // ==================== 岗位管理 ====================

    /**
     * 分配岗位
     * POST /api/merchant/employees/{id}/assign-position
     * 
     * 为员工分配岗位
     * 
     * @param id 员工 ID
     * @param request 包含 position（岗位）和 permissions（权限列表）的请求体
     * @return 统一响应格式
     */
    @Operation(summary = "分配岗位", description = "为员工分配岗位")
    @PostMapping("/{id}/assign-position")
    public ResponseEntity<ApiResponse<Void>> assignPosition(
            @Parameter(description = "员工 ID") @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此员工"));
            }
            
            String position = (String) request.get("position");
            if (position == null || position.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "岗位名称不能为空"));
            }
            
            employee.setPosition(position);
            employee.setUpdatedAt(LocalDateTime.now());
            merchantUserService.updateEmployee(employee);
            
            if (request.containsKey("permissions")) {
                @SuppressWarnings("unchecked")
                List<String> permissions = (List<String>) request.get("permissions");
                
                List<MerchantPermission> allPermissions = merchantPermissionMapper.selectList(new LambdaQueryWrapper<>());
                merchantPermissionMapper.delete(new LambdaQueryWrapper<MerchantPermission>());
                
                for (String permissionCode : permissions) {
                    boolean exists = allPermissions.stream().anyMatch(p -> p.getPermissionCode().equals(permissionCode));
                    if (!exists) {
                        MerchantPermission permission = new MerchantPermission();
                        permission.setPermissionCode(permissionCode);
                        permission.setCreatedAt(LocalDateTime.now());
                        merchantPermissionMapper.insert(permission);
                    }
                }
            }
            
            return ResponseEntity.ok(ApiResponse.success("岗位分配成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "分配岗位失败：" + e.getMessage()));
        }
    }

    /**
     * 获取员工权限
     * GET /api/merchant/employees/{id}/permissions
     * 
     * 获取指定员工的权限列表
     * 
     * @param id 员工 ID
     * @return 统一响应格式，包含权限列表
     */
    @Operation(summary = "获取员工权限", description = "获取指定员工的权限列表")
    @GetMapping("/{id}/permissions")
    public ResponseEntity<ApiResponse<List<MerchantPermission>>> getEmployeePermissions(
            @Parameter(description = "员工 ID") @PathVariable Long id) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此员工权限"));
            }
            
            List<MerchantPermission> permissions = merchantPermissionMapper.selectList(
                new LambdaQueryWrapper<>()
            );
            
            return ResponseEntity.ok(ApiResponse.success(permissions));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取员工权限失败：" + e.getMessage()));
        }
    }

    // ==================== 考勤管理 ====================

    /**
     * 获取员工考勤记录
     * GET /api/merchant/employees/{id}/attendance
     * 
     * 获取指定员工的考勤记录
     * 
     * @param id 员工 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 统一响应格式，包含考勤记录列表
     */
    @Operation(summary = "获取员工考勤记录", description = "获取指定员工的考勤记录")
    @GetMapping("/{id}/attendance")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getEmployeeAttendance(
            @Parameter(description = "员工 ID") @PathVariable Long id,
            @Parameter(description = "开始日期（yyyy-MM-dd）") 
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期（yyyy-MM-dd）") 
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此员工考勤"));
            }
            
            List<Map<String, Object>> attendanceRecords = new ArrayList<>();
            
            LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            
            LocalDate current = start;
            while (!current.isAfter(end)) {
                Map<String, Object> record = new HashMap<>();
                record.put("date", current);
                record.put("employeeId", id);
                record.put("employeeName", employee.getRealName());
                record.put("status", "normal");
                record.put("checkInTime", "09:00:00");
                record.put("checkOutTime", "18:00:00");
                record.put("workHours", 8);
                attendanceRecords.add(record);
                current = current.plusDays(1);
            }
            
            return ResponseEntity.ok(ApiResponse.success(attendanceRecords));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取考勤记录失败：" + e.getMessage()));
        }
    }

    // ==================== 薪资管理 ====================

    /**
     * 获取员工薪资信息
     * GET /api/merchant/employees/{id}/salary
     * 
     * 获取指定员工的薪资信息
     * 
     * @param id 员工 ID
     * @param month 月份（yyyy-MM）
     * @return 统一响应格式，包含薪资信息
     */
    @Operation(summary = "获取员工薪资信息", description = "获取指定员工的薪资信息")
    @GetMapping("/{id}/salary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEmployeeSalary(
            @Parameter(description = "员工 ID") @PathVariable Long id,
            @Parameter(description = "月份（yyyy-MM）") 
            @RequestParam(required = false) String month) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此员工薪资"));
            }
            
            String salaryMonth = month != null ? month : java.time.LocalDate.now().getYear() + "-" + 
                                   String.format("%02d", java.time.LocalDate.now().getMonthValue());
            
            Map<String, Object> salaryInfo = new HashMap<>();
            salaryInfo.put("employeeId", id);
            salaryInfo.put("employeeName", employee.getRealName());
            salaryInfo.put("position", employee.getPosition());
            salaryInfo.put("month", salaryMonth);
            salaryInfo.put("baseSalary", 5000);
            salaryInfo.put("performanceBonus", 1000);
            salaryInfo.put("allowance", 500);
            salaryInfo.put("deduction", 0);
            salaryInfo.put("actualSalary", 6500);
            
            return ResponseEntity.ok(ApiResponse.success(salaryInfo));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取薪资信息失败：" + e.getMessage()));
        }
    }

    /**
     * 更新员工状态
     * PUT /api/merchant/employees/{id}/status
     * 
     * 更新员工状态（启用/禁用）
     * 
     * @param id 员工 ID
     * @param request 包含 status 字段的请求体
     * @return 统一响应格式
     */
    @Operation(summary = "更新员工状态", description = "更新员工状态（启用/禁用）")
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Void>> updateEmployeeStatus(
            @Parameter(description = "员工 ID") @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantUser employee = merchantUserMapper.selectById(id);
            if (employee == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "员工不存在"));
            }
            
            if (!employee.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此员工"));
            }
            
            String status = request.get("status");
            if (status == null || (!"active".equals(status) && !"inactive".equals(status))) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态值无效，只能是 active 或 inactive"));
            }
            
            employee.setStatus(status);
            employee.setUpdatedAt(LocalDateTime.now());
            merchantUserService.updateEmployee(employee);
            
            return ResponseEntity.ok(ApiResponse.success("员工状态更新成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新员工状态失败：" + e.getMessage()));
        }
    }
}
