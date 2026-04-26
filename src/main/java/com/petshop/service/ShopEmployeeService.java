package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.ShopEmployee;
import com.petshop.entity.ShopEmployeeAttendance;
import com.petshop.entity.ShopEmployeePerformance;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 店铺员工服务接口
 */
public interface ShopEmployeeService {

    // ==================== 员工 CRUD ====================
    
    /**
     * 根据 ID 获取员工信息
     */
    ShopEmployee getEmployeeById(Long employeeId);

    /**
     * 获取商家所有员工列表
     */
    List<ShopEmployee> getEmployeesByMerchantId(Long merchantId);

    /**
     * 添加员工
     */
    ShopEmployee addEmployee(ShopEmployee employee);

    /**
     * 更新员工信息
     */
    ShopEmployee updateEmployee(ShopEmployee employee);

    /**
     * 删除员工
     */
    void deleteEmployee(Long employeeId);

    /**
     * 分页查询员工
     */
    Page<ShopEmployee> getEmployeesPage(Long merchantId, int page, int size);

    /**
     * 根据岗位查询员工
     */
    List<ShopEmployee> getEmployeesByPosition(Long merchantId, String position);

    /**
     * 更新员工岗位
     */
    void updateEmployeePosition(Long employeeId, String position, String department);

    /**
     * 员工入职
     */
    void employeeEntry(Long employeeId);

    /**
     * 员工离职
     */
    void employeeLeave(Long employeeId, LocalDateTime leaveDate);

    // ==================== 考勤管理 ====================
    
    /**
     * 员工打卡（上班）
     */
    ShopEmployeeAttendance clockIn(Long employeeId, LocalDateTime clockInTime);

    /**
     * 员工打卡（下班）
     */
    ShopEmployeeAttendance clockOut(Long employeeId, LocalDateTime clockOutTime);

    /**
     * 获取员工考勤记录
     */
    List<ShopEmployeeAttendance> getAttendanceRecords(Long employeeId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 获取商家考勤记录
     */
    List<ShopEmployeeAttendance> getMerchantAttendanceRecords(Long merchantId, LocalDateTime date);

    /**
     * 统计员工考勤
     */
    Map<String, Object> getAttendanceStatistics(Long employeeId, LocalDateTime startDate, LocalDateTime endDate);

    /**
     * 更新考勤状态
     */
    void updateAttendanceStatus(Long attendanceId, String status, String remark);

    // ==================== 绩效考核 ====================
    
    /**
     * 创建绩效考核
     */
    ShopEmployeePerformance createPerformance(ShopEmployeePerformance performance);

    /**
     * 更新绩效考核
     */
    ShopEmployeePerformance updatePerformance(ShopEmployeePerformance performance);

    /**
     * 获取员工绩效考核列表
     */
    List<ShopEmployeePerformance> getEmployeePerformances(Long employeeId);

    /**
     * 获取商家绩效考核列表
     */
    List<ShopEmployeePerformance> getMerchantPerformances(Long merchantId, LocalDateTime month);

    /**
     * 计算员工绩效
     */
    ShopEmployeePerformance calculatePerformance(Long employeeId, LocalDateTime month);

    /**
     * 批量计算绩效
     */
    List<ShopEmployeePerformance> batchCalculatePerformances(Long merchantId, LocalDateTime month);

    // ==================== 薪资计算 ====================
    
    /**
     * 计算员工薪资
     */
    BigDecimal calculateEmployeeSalary(Long employeeId, LocalDateTime month);

    /**
     * 获取员工薪资详情
     */
    Map<String, Object> getEmployeeSalaryDetail(Long employeeId, LocalDateTime month);

    /**
     * 批量计算薪资
     */
    List<Map<String, Object>> batchCalculateSalaries(Long merchantId, LocalDateTime month);

    /**
     * 更新员工底薪
     */
    void updateBaseSalary(Long employeeId, BigDecimal baseSalary);
}
