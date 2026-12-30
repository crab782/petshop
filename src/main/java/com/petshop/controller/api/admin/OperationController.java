package com.petshop.controller.api.admin;

import com.petshop.dto.*;
import com.petshop.entity.*;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.platform.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Tag(name = "平台端运营管理", description = "平台端运营管理相关接口（运营人员、角色、考勤、薪资、绩效）")
@RestController
@RequestMapping("/api/admin/operation")
@PreAuthorize("hasRole('ADMIN')")
public class OperationController {

    @Autowired
    private OperationUserService operationUserService;

    @Autowired
    private OperationRoleService operationRoleService;

    @Autowired
    private OperationAttendanceService operationAttendanceService;

    @Autowired
    private OperationSalaryService operationSalaryService;

    @Autowired
    private OperationPerformanceService operationPerformanceService;

    // ==================== 运营人员管理接口 ====================

    @Operation(summary = "获取运营人员列表", description = "获取运营人员列表，支持关键字、部门、状态筛选和分页")
    @GetMapping("/users")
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
        
        return buildPageResult(dtoList, userPage.getTotal(), userPage.getPages(), page, pageSize);
    }

    @Operation(summary = "创建运营人员", description = "创建新的运营人员")
    @PostMapping("/users")
    @RequirePermission(value = {"operation:user:create"})
    public ResponseEntity<ApiResponse<Integer>> createUser(
            @Valid @RequestBody @Parameter(description = "运营人员创建请求") OperationUserCreateRequest request) {
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.createUser(request, currentAdminId);
        return ResponseEntity.ok(ApiResponse.success("运营人员创建成功", user.getId()));
    }

    @Operation(summary = "更新运营人员", description = "更新运营人员信息")
    @PutMapping("/users/{id}")
    @RequirePermission(value = {"operation:user:edit"})
    public ResponseEntity<ApiResponse<OperationUserDTO>> updateUser(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "运营人员更新请求") OperationUserUpdateRequest request) {
        Integer currentAdminId = getCurrentAdminId();
        OperationUser user = operationUserService.updateUser(id, request, currentAdminId);
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success("运营人员更新成功", dto));
    }

    @Operation(summary = "删除运营人员", description = "删除运营人员")
    @DeleteMapping("/users/{id}")
    @RequirePermission(value = {"operation:user:delete"})
    public ResponseEntity<ApiResponse<Boolean>> deleteUser(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id) {
        operationUserService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("运营人员删除成功", true));
    }

    @Operation(summary = "更新运营人员状态", description = "更新运营人员状态（active/inactive/resigned）")
    @PutMapping("/users/{id}/status")
    @RequirePermission(value = {"operation:user:edit"})
    public ResponseEntity<ApiResponse<OperationUserDTO>> updateUserStatus(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "状态更新请求") OperationUserStatusUpdateRequest request) {
        OperationUser user = operationUserService.updateUserStatus(id, request.getStatus());
        
        OperationUserDTO dto = new OperationUserDTO();
        BeanUtils.copyProperties(user, dto);
        
        return ResponseEntity.ok(ApiResponse.success("运营人员状态更新成功", dto));
    }

    @Operation(summary = "重置运营人员密码", description = "重置运营人员密码")
    @PostMapping("/users/{id}/reset-password")
    @RequirePermission(value = {"operation:user:edit"})
    public ResponseEntity<ApiResponse<Boolean>> resetPassword(
            @PathVariable @Parameter(description = "运营人员 ID") Integer id,
            @RequestBody(required = false) Map<String, Object> body) {
        String newPassword = body == null ? null : (String) body.get("newPassword");
        operationUserService.resetPassword(id, newPassword);
        return ResponseEntity.ok(ApiResponse.success("密码重置成功", true));
    }

    // ==================== 角色权限管理接口 ====================

    @Operation(summary = "获取角色列表", description = "获取角色列表，支持关键字、状态筛选和分页")
    @GetMapping("/roles")
    @RequirePermission(value = {"operation:role:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRoles(
            @RequestParam(required = false) @Parameter(description = "关键字") String keyword,
            @RequestParam(required = false) @Parameter(description = "状态") String status,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        var rolePage = operationRoleService.getRoles(keyword, status, page, pageSize);
        
        List<OperationRoleDTO> dtoList = rolePage.getRecords().stream().map(role -> {
            OperationRoleDTO dto = new OperationRoleDTO();
            BeanUtils.copyProperties(role, dto);
            return dto;
        }).collect(Collectors.toList());
        
        return buildPageResult(dtoList, rolePage.getTotal(), rolePage.getPages(), page, pageSize);
    }

    @Operation(summary = "创建角色", description = "创建新的角色")
    @PostMapping("/roles")
    @RequirePermission(value = {"operation:role:create"})
    public ResponseEntity<ApiResponse<Integer>> createRole(
            @Valid @RequestBody @Parameter(description = "角色创建请求") OperationRoleCreateRequest request) {
        Integer currentAdminId = getCurrentAdminId();
        OperationRole role = operationRoleService.createRole(
                request.getRoleName(), request.getRoleCode(), 
                request.getRoleDescription(), request.getRoleLevel(), 
                request.getPermissionIds(), currentAdminId);
        return ResponseEntity.ok(ApiResponse.success("角色创建成功", role.getId()));
    }

    @Operation(summary = "更新角色", description = "更新角色信息")
    @PutMapping("/roles/{id}")
    @RequirePermission(value = {"operation:role:edit"})
    public ResponseEntity<ApiResponse<OperationRoleDTO>> updateRole(
            @PathVariable @Parameter(description = "角色 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "角色更新请求") OperationRoleUpdateRequest request) {
        OperationRole role = operationRoleService.updateRole(
                id, request.getRoleName(), request.getRoleCode(), 
                request.getRoleDescription(), request.getRoleLevel(), 
                request.getPermissionIds());
        
        OperationRoleDTO dto = new OperationRoleDTO();
        BeanUtils.copyProperties(role, dto);
        
        return ResponseEntity.ok(ApiResponse.success("角色更新成功", dto));
    }

    @Operation(summary = "删除角色", description = "删除角色")
    @DeleteMapping("/roles/{id}")
    @RequirePermission(value = {"operation:role:delete"})
    public ResponseEntity<ApiResponse<Boolean>> deleteRole(
            @PathVariable @Parameter(description = "角色 ID") Integer id) {
        operationRoleService.deleteRole(id);
        return ResponseEntity.ok(ApiResponse.success("角色删除成功", true));
    }

    @Operation(summary = "配置角色权限", description = "为角色配置权限")
    @PutMapping("/roles/{id}/permissions")
    @RequirePermission(value = {"operation:role:edit"})
    public ResponseEntity<ApiResponse<Boolean>> updateRolePermissions(
            @PathVariable @Parameter(description = "角色 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "权限配置请求") OperationRolePermissionsRequest request) {
        operationRoleService.updateRolePermissions(id, request.getPermissionIds());
        return ResponseEntity.ok(ApiResponse.success("角色权限配置成功", true));
    }

    @Operation(summary = "获取所有权限", description = "获取系统所有权限列表")
    @GetMapping("/permissions")
    @RequirePermission(value = {"operation:role:view"})
    public ResponseEntity<ApiResponse<List<OperationPermissionDTO>>> getAllPermissions() {
        List<OperationPermission> permissions = operationRoleService.getAllPermissions();
        
        List<OperationPermissionDTO> dtoList = permissions.stream().map(permission -> {
            OperationPermissionDTO dto = new OperationPermissionDTO();
            BeanUtils.copyProperties(permission, dto);
            return dto;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(dtoList));
    }

    // ==================== 考勤管理接口 ====================

    @Operation(summary = "获取考勤列表", description = "获取考勤记录列表，支持用户、日期范围、状态筛选和分页")
    @GetMapping("/attendance")
    @RequirePermission(value = {"operation:attendance:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAttendances(
            @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId,
            @RequestParam(required = false) @Parameter(description = "开始日期") String startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期") String endDate,
            @RequestParam(required = false) @Parameter(description = "状态") String status,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        java.time.LocalDate start = startDate != null ? java.time.LocalDate.parse(startDate) : null;
        java.time.LocalDate end = endDate != null ? java.time.LocalDate.parse(endDate) : null;
        
        var attendancePage = operationAttendanceService.getAttendances(userId, start, end, status, page, pageSize);
        
        List<OperationAttendanceDTO> dtoList = attendancePage.getRecords().stream().map(attendance -> {
            OperationAttendanceDTO dto = new OperationAttendanceDTO();
            BeanUtils.copyProperties(attendance, dto);
            if (attendance.getUser() != null) {
                dto.setUserName(attendance.getUser().getRealName());
            }
            return dto;
        }).collect(Collectors.toList());
        
        return buildPageResult(dtoList, attendancePage.getTotal(), attendancePage.getPages(), page, pageSize);
    }

    @Operation(summary = "打卡", description = "签到或签退打卡")
    @PostMapping("/attendance/clock")
    @RequirePermission(value = {"operation:attendance:clock"})
    public ResponseEntity<ApiResponse<OperationAttendanceDTO>> clock(
            @Valid @RequestBody @Parameter(description = "打卡请求") OperationAttendanceClockRequest request) {
        Integer currentUserId = getCurrentAdminId();
        OperationAttendance attendance = operationAttendanceService.clockIn(
                currentUserId, request.getType(), request.getLocation(), request.getRemark());
        
        OperationAttendanceDTO dto = new OperationAttendanceDTO();
        BeanUtils.copyProperties(attendance, dto);
        
        return ResponseEntity.ok(ApiResponse.success("打卡成功", dto));
    }

    @Operation(summary = "获取考勤统计", description = "获取指定日期范围内的考勤统计数据")
    @GetMapping("/attendance/stats")
    @RequirePermission(value = {"operation:attendance:view"})
    public ResponseEntity<ApiResponse<OperationAttendanceService.AttendanceStats>> getAttendanceStats(
            @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId,
            @RequestParam @Parameter(description = "开始日期") String startDate,
            @RequestParam @Parameter(description = "结束日期") String endDate) {
        
        java.time.LocalDate start = java.time.LocalDate.parse(startDate);
        java.time.LocalDate end = java.time.LocalDate.parse(endDate);
        
        OperationAttendanceService.AttendanceStats stats = 
                operationAttendanceService.getStats(userId, start, end);
        
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==================== 薪资管理接口 ====================

    @Operation(summary = "获取薪资列表", description = "获取薪资记录列表，支持用户、月份、发放状态筛选和分页")
    @GetMapping("/salary")
    @RequirePermission(value = {"operation:salary:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalaries(
            @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId,
            @RequestParam(required = false) @Parameter(description = "薪资月份") String salaryMonth,
            @RequestParam(required = false) @Parameter(description = "发放状态") String paymentStatus,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        var salaryPage = operationSalaryService.getSalaries(userId, salaryMonth, paymentStatus, page, pageSize);
        
        List<OperationSalaryDTO> dtoList = salaryPage.getRecords().stream().map(salary -> {
            OperationSalaryDTO dto = new OperationSalaryDTO();
            BeanUtils.copyProperties(salary, dto);
            if (salary.getUser() != null) {
                dto.setUserName(salary.getUser().getRealName());
            }
            return dto;
        }).collect(Collectors.toList());
        
        return buildPageResult(dtoList, salaryPage.getTotal(), salaryPage.getPages(), page, pageSize);
    }

    @Operation(summary = "计算薪资", description = "计算指定用户的薪资")
    @PostMapping("/salary/calculate")
    @RequirePermission(value = {"operation:salary:create"})
    public ResponseEntity<ApiResponse<OperationSalaryDTO>> calculateSalary(
            @Valid @RequestBody @Parameter(description = "薪资计算请求") OperationSalaryCalculateRequest request) {
        OperationSalary salary = operationSalaryService.calculateSalary(request);
        
        OperationSalaryDTO dto = new OperationSalaryDTO();
        BeanUtils.copyProperties(salary, dto);
        
        return ResponseEntity.ok(ApiResponse.success("薪资计算成功", dto));
    }

    @Operation(summary = "更新薪资设置", description = "更新薪资参数设置")
    @PutMapping("/salary/settings")
    @RequirePermission(value = {"operation:salary:edit"})
    public ResponseEntity<ApiResponse<OperationSalaryDTO>> updateSalarySettings(
            @Valid @RequestBody @Parameter(description = "薪资设置请求") OperationSalarySettingsRequest request,
            @RequestParam @Parameter(description = "用户 ID") Integer userId,
            @RequestParam @Parameter(description = "薪资月份") String salaryMonth) {
        OperationSalary salary = operationSalaryService.updateSalarySettings(
                userId, salaryMonth, request.getBaseSalary(), 
                request.getPerformanceSalaryRatio(), request.getSocialSecurityRatio(), 
                request.getTaxRatio());
        
        OperationSalaryDTO dto = new OperationSalaryDTO();
        BeanUtils.copyProperties(salary, dto);
        
        return ResponseEntity.ok(ApiResponse.success("薪资设置更新成功", dto));
    }

    @Operation(summary = "发放薪资", description = "标记薪资为已发放")
    @PutMapping("/salary/{id}/pay")
    @RequirePermission(value = {"operation:salary:edit"})
    public ResponseEntity<ApiResponse<OperationSalaryDTO>> paySalary(
            @PathVariable @Parameter(description = "薪资 ID") Integer id) {
        OperationSalary salary = operationSalaryService.paySalary(id);
        
        OperationSalaryDTO dto = new OperationSalaryDTO();
        BeanUtils.copyProperties(salary, dto);
        
        return ResponseEntity.ok(ApiResponse.success("薪资发放成功", dto));
    }

    @Operation(summary = "获取薪资统计", description = "获取指定月份的薪资统计数据")
    @GetMapping("/salary/stats")
    @RequirePermission(value = {"operation:salary:view"})
    public ResponseEntity<ApiResponse<OperationSalaryService.SalaryStats>> getSalaryStats(
            @RequestParam(required = false) @Parameter(description = "薪资月份") String salaryMonth) {
        OperationSalaryService.SalaryStats stats = operationSalaryService.getStats(salaryMonth);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==================== 绩效管理接口 ====================

    @Operation(summary = "获取绩效列表", description = "获取绩效考核记录列表，支持用户、月份、状态筛选和分页")
    @GetMapping("/performance")
    @RequirePermission(value = {"operation:performance:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPerformances(
            @RequestParam(required = false) @Parameter(description = "用户 ID") Integer userId,
            @RequestParam(required = false) @Parameter(description = "考核月份") String assessmentMonth,
            @RequestParam(required = false) @Parameter(description = "状态") String status,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        var performancePage = operationPerformanceService.getPerformances(userId, assessmentMonth, status, page, pageSize);
        
        List<OperationPerformanceDTO> dtoList = performancePage.getRecords().stream().map(performance -> {
            OperationPerformanceDTO dto = new OperationPerformanceDTO();
            BeanUtils.copyProperties(performance, dto);
            if (performance.getUser() != null) {
                dto.setUserName(performance.getUser().getRealName());
            }
            if (performance.getAssessor() != null) {
                dto.setAssessorName(performance.getAssessor().getRealName());
            }
            return dto;
        }).collect(Collectors.toList());
        
        return buildPageResult(dtoList, performancePage.getTotal(), performancePage.getPages(), page, pageSize);
    }

    @Operation(summary = "绩效考核", description = "对指定用户进行绩效考核")
    @PostMapping("/performance/evaluate")
    @RequirePermission(value = {"operation:performance:create"})
    public ResponseEntity<ApiResponse<OperationPerformanceDTO>> evaluate(
            @Valid @RequestBody @Parameter(description = "绩效考核请求") OperationPerformanceEvaluateRequest request) {
        Integer assessorId = getCurrentAdminId();
        OperationPerformance performance = operationPerformanceService.evaluate(request, assessorId);
        
        OperationPerformanceDTO dto = new OperationPerformanceDTO();
        BeanUtils.copyProperties(performance, dto);
        
        return ResponseEntity.ok(ApiResponse.success("绩效考核成功", dto));
    }

    @Operation(summary = "审批绩效", description = "审批绩效考核结果")
    @PutMapping("/performance/{id}/approve")
    @RequirePermission(value = {"operation:performance:edit"})
    public ResponseEntity<ApiResponse<OperationPerformanceDTO>> approvePerformance(
            @PathVariable @Parameter(description = "绩效 ID") Integer id,
            @RequestParam(required = false) @Parameter(description = "审批意见") String comment) {
        OperationPerformance performance = operationPerformanceService.approve(id, comment);
        
        OperationPerformanceDTO dto = new OperationPerformanceDTO();
        BeanUtils.copyProperties(performance, dto);
        
        return ResponseEntity.ok(ApiResponse.success("绩效审批成功", dto));
    }

    @Operation(summary = "获取 KPI 列表", description = "获取 KPI 指标列表")
    @GetMapping("/performance/kpi")
    @RequirePermission(value = {"operation:performance:view"})
    public ResponseEntity<ApiResponse<List<OperationKpiDTO>>> getKpiList() {
        // TODO: 实现 KPI 列表获取逻辑
        List<OperationKpiDTO> kpiList = java.util.Collections.emptyList();
        return ResponseEntity.ok(ApiResponse.success(kpiList));
    }

    @Operation(summary = "设置 KPI", description = "设置用户的 KPI 指标")
    @PutMapping("/performance/kpi")
    @RequirePermission(value = {"operation:performance:edit"})
    public ResponseEntity<ApiResponse<Boolean>> setKpi(
            @Valid @RequestBody @Parameter(description = "KPI 设置请求") OperationKpiSetRequest request) {
        // TODO: 实现 KPI 设置逻辑
        return ResponseEntity.ok(ApiResponse.success("KPI 设置成功", true));
    }

    @Operation(summary = "获取绩效统计", description = "获取指定月份的绩效统计数据")
    @GetMapping("/performance/stats")
    @RequirePermission(value = {"operation:performance:view"})
    public ResponseEntity<ApiResponse<OperationPerformanceService.PerformanceStats>> getPerformanceStats(
            @RequestParam(required = false) @Parameter(description = "考核月份") String assessmentMonth) {
        OperationPerformanceService.PerformanceStats stats = 
                operationPerformanceService.getStats(assessmentMonth);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==================== 辅助方法 ====================

    private ResponseEntity<ApiResponse<Map<String, Object>>> buildPageResult(
            List<?> content, long totalElements, long totalPages, int page, int pageSize) {
        Map<String, Object> result = new HashMap<>();
        result.put("content", content);
        result.put("totalElements", totalElements);
        result.put("totalPages", totalPages);
        result.put("number", page);
        result.put("size", pageSize);
        result.put("hasNext", page < totalPages - 1);
        result.put("hasPrevious", page > 0);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    private Integer getCurrentAdminId() {
        // TODO: 从 SecurityContext 中获取当前登录的管理员 ID
        // 这里暂时返回 1 作为示例
        return 1;
    }
}
