package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.ShopEmployee;
import com.petshop.entity.ShopEmployeeAttendance;
import com.petshop.entity.ShopEmployeePerformance;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.ShopEmployeeAttendanceMapper;
import com.petshop.mapper.ShopEmployeeMapper;
import com.petshop.mapper.ShopEmployeePerformanceMapper;
import com.petshop.service.ShopEmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;

/**
 * 店铺员工服务实现类
 */
@Service
public class ShopEmployeeServiceImpl implements ShopEmployeeService {

    @Autowired
    private ShopEmployeeMapper shopEmployeeMapper;

    @Autowired
    private ShopEmployeeAttendanceMapper shopEmployeeAttendanceMapper;

    @Autowired
    private ShopEmployeePerformanceMapper shopEmployeePerformanceMapper;

    // ==================== 员工 CRUD ====================
    
    @Override
    public ShopEmployee getEmployeeById(Long employeeId) {
        return shopEmployeeMapper.selectById(employeeId);
    }

    @Override
    public List<ShopEmployee> getEmployeesByMerchantId(Long merchantId) {
        LambdaQueryWrapper<ShopEmployee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployee::getMerchantId, merchantId)
                .ne(ShopEmployee::getStatus, "left")
                .orderByDesc(ShopEmployee::getEntryDate);
        return shopEmployeeMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployee addEmployee(ShopEmployee employee) {
        if (employee == null || employee.getMerchantId() == null) {
            throw new IllegalArgumentException("商家 ID 不能为空");
        }
        
        employee.setStatus("active");
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        shopEmployeeMapper.insert(employee);
        return employee;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployee updateEmployee(ShopEmployee employee) {
        if (employee == null || employee.getId() == null) {
            throw new IllegalArgumentException("员工信息不能为空");
        }
        
        ShopEmployee existing = shopEmployeeMapper.selectById(employee.getId());
        if (existing == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        employee.setUpdatedAt(LocalDateTime.now());
        shopEmployeeMapper.updateById(employee);
        return employee;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteEmployee(Long employeeId) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        shopEmployeeMapper.deleteById(employeeId);
    }

    @Override
    public Page<ShopEmployee> getEmployeesPage(Long merchantId, int page, int size) {
        Page<ShopEmployee> resultPage = new Page<>(page, size);
        LambdaQueryWrapper<ShopEmployee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployee::getMerchantId, merchantId)
                .ne(ShopEmployee::getStatus, "left")
                .orderByDesc(ShopEmployee::getEntryDate);
        return shopEmployeeMapper.selectPage(resultPage, wrapper);
    }

    @Override
    public List<ShopEmployee> getEmployeesByPosition(Long merchantId, String position) {
        LambdaQueryWrapper<ShopEmployee> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployee::getMerchantId, merchantId)
                .eq(ShopEmployee::getPosition, position)
                .ne(ShopEmployee::getStatus, "left");
        return shopEmployeeMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateEmployeePosition(Long employeeId, String position, String department) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        employee.setPosition(position);
        employee.setDepartment(department);
        employee.setUpdatedAt(LocalDateTime.now());
        shopEmployeeMapper.updateById(employee);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void employeeEntry(Long employeeId) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        employee.setStatus("active");
        employee.setEntryDate(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        shopEmployeeMapper.updateById(employee);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void employeeLeave(Long employeeId, LocalDateTime leaveDate) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        employee.setStatus("left");
        employee.setLeaveDate(leaveDate);
        employee.setUpdatedAt(LocalDateTime.now());
        shopEmployeeMapper.updateById(employee);
    }

    // ==================== 考勤管理 ====================
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployeeAttendance clockIn(Long employeeId, LocalDateTime clockInTime) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        LocalDateTime today = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime tomorrow = today.plusDays(1);
        
        LambdaQueryWrapper<ShopEmployeeAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeeAttendance::getEmployeeId, employeeId)
                .ge(ShopEmployeeAttendance::getAttendanceDate, today)
                .lt(ShopEmployeeAttendance::getAttendanceDate, tomorrow);
        
        List<ShopEmployeeAttendance> todayRecords = shopEmployeeAttendanceMapper.selectList(wrapper);
        if (!todayRecords.isEmpty()) {
            throw new IllegalStateException("今日已打卡");
        }
        
        ShopEmployeeAttendance attendance = new ShopEmployeeAttendance();
        attendance.setEmployeeId(employeeId);
        attendance.setMerchantId(employee.getMerchantId() != null ? employee.getMerchantId().longValue() : null);
        attendance.setAttendanceDate(LocalDateTime.now());
        attendance.setClockInTime(clockInTime);
        attendance.setStatus("present");
        attendance.setCreatedAt(LocalDateTime.now());
        attendance.setUpdatedAt(LocalDateTime.now());
        
        shopEmployeeAttendanceMapper.insert(attendance);
        return attendance;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployeeAttendance clockOut(Long employeeId, LocalDateTime clockOutTime) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        LocalDateTime today = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime tomorrow = today.plusDays(1);
        
        LambdaQueryWrapper<ShopEmployeeAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeeAttendance::getEmployeeId, employeeId)
                .ge(ShopEmployeeAttendance::getAttendanceDate, today)
                .lt(ShopEmployeeAttendance::getAttendanceDate, tomorrow);
        
        List<ShopEmployeeAttendance> todayRecords = shopEmployeeAttendanceMapper.selectList(wrapper);
        if (todayRecords.isEmpty()) {
            throw new ResourceNotFoundException("今日未打卡上班");
        }
        
        ShopEmployeeAttendance attendance = todayRecords.get(0);
        attendance.setClockOutTime(clockOutTime);
        
        if (attendance.getClockInTime() != null) {
            double workHours = (double) Duration.between(attendance.getClockInTime(), clockOutTime).toMinutes() / 60.0;
            attendance.setWorkHours(workHours);
        }
        
        attendance.setUpdatedAt(LocalDateTime.now());
        shopEmployeeAttendanceMapper.updateById(attendance);
        return attendance;
    }

    @Override
    public List<ShopEmployeeAttendance> getAttendanceRecords(Long employeeId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<ShopEmployeeAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeeAttendance::getEmployeeId, employeeId)
                .ge(ShopEmployeeAttendance::getAttendanceDate, startDate)
                .le(ShopEmployeeAttendance::getAttendanceDate, endDate)
                .orderByDesc(ShopEmployeeAttendance::getAttendanceDate);
        return shopEmployeeAttendanceMapper.selectList(wrapper);
    }

    @Override
    public List<ShopEmployeeAttendance> getMerchantAttendanceRecords(Long merchantId, LocalDateTime date) {
        LocalDateTime startOfDay = date.withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        
        LambdaQueryWrapper<ShopEmployeeAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeeAttendance::getMerchantId, merchantId)
                .ge(ShopEmployeeAttendance::getAttendanceDate, startOfDay)
                .lt(ShopEmployeeAttendance::getAttendanceDate, endOfDay)
                .orderByDesc(ShopEmployeeAttendance::getAttendanceDate);
        return shopEmployeeAttendanceMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getAttendanceStatistics(Long employeeId, LocalDateTime startDate, LocalDateTime endDate) {
        List<ShopEmployeeAttendance> records = getAttendanceRecords(employeeId, startDate, endDate);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDays", records.size());
        
        long presentDays = records.stream().filter(r -> "present".equals(r.getStatus())).count();
        long lateDays = records.stream().filter(r -> "late".equals(r.getStatus())).count();
        long absentDays = records.stream().filter(r -> "absent".equals(r.getStatus())).count();
        long leaveDays = records.stream().filter(r -> "leave".equals(r.getStatus())).count();
        
        stats.put("presentDays", presentDays);
        stats.put("lateDays", lateDays);
        stats.put("absentDays", absentDays);
        stats.put("leaveDays", leaveDays);
        
        double totalWorkHours = records.stream()
                .filter(r -> r.getWorkHours() != null)
                .mapToDouble(r -> r.getWorkHours())
                .sum();
        stats.put("totalWorkHours", totalWorkHours);
        
        return stats;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateAttendanceStatus(Long attendanceId, String status, String remark) {
        ShopEmployeeAttendance attendance = shopEmployeeAttendanceMapper.selectById(attendanceId);
        if (attendance == null) {
            throw new ResourceNotFoundException("考勤记录不存在");
        }
        
        attendance.setStatus(status);
        attendance.setRemark(remark);
        attendance.setUpdatedAt(LocalDateTime.now());
        shopEmployeeAttendanceMapper.updateById(attendance);
    }

    // ==================== 绩效考核 ====================
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployeePerformance createPerformance(ShopEmployeePerformance performance) {
        if (performance == null || performance.getEmployeeId() == null) {
            throw new IllegalArgumentException("员工 ID 不能为空");
        }
        
        performance.setCreatedAt(LocalDateTime.now());
        performance.setUpdatedAt(LocalDateTime.now());
        shopEmployeePerformanceMapper.insert(performance);
        return performance;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployeePerformance updatePerformance(ShopEmployeePerformance performance) {
        if (performance == null || performance.getId() == null) {
            throw new IllegalArgumentException("绩效信息不能为空");
        }
        
        ShopEmployeePerformance existing = shopEmployeePerformanceMapper.selectById(performance.getId());
        if (existing == null) {
            throw new ResourceNotFoundException("绩效记录不存在");
        }
        
        performance.setUpdatedAt(LocalDateTime.now());
        shopEmployeePerformanceMapper.updateById(performance);
        return performance;
    }

    @Override
    public List<ShopEmployeePerformance> getEmployeePerformances(Long employeeId) {
        LambdaQueryWrapper<ShopEmployeePerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeePerformance::getEmployeeId, employeeId)
                .orderByDesc(ShopEmployeePerformance::getAssessmentMonth);
        return shopEmployeePerformanceMapper.selectList(wrapper);
    }

    @Override
    public List<ShopEmployeePerformance> getMerchantPerformances(Long merchantId, LocalDateTime month) {
        LambdaQueryWrapper<ShopEmployeePerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeePerformance::getMerchantId, merchantId);
        
        if (month != null) {
            wrapper.eq(ShopEmployeePerformance::getAssessmentMonth, month);
        }
        
        wrapper.orderByDesc(ShopEmployeePerformance::getAssessmentMonth);
        return shopEmployeePerformanceMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopEmployeePerformance calculatePerformance(Long employeeId, LocalDateTime month) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        LambdaQueryWrapper<ShopEmployeePerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeePerformance::getEmployeeId, employeeId)
                .eq(ShopEmployeePerformance::getAssessmentMonth, month);
        
        List<ShopEmployeePerformance> existing = shopEmployeePerformanceMapper.selectList(wrapper);
        if (!existing.isEmpty()) {
            return existing.get(0);
        }
        
        ShopEmployeePerformance performance = new ShopEmployeePerformance();
        performance.setEmployeeId(employeeId);
        performance.setMerchantId(employee.getMerchantId() != null ? employee.getMerchantId().longValue() : null);
        performance.setAssessmentMonth(month);
        performance.setBaseSalary(employee.getBaseSalary());
        
        double performanceScore = calculatePerformanceScore(employeeId, month);
        performance.setPerformanceScore(performanceScore);
        
        String level = getPerformanceLevel(performanceScore);
        performance.setPerformanceLevel(level);
        
        BigDecimal performanceSalary = calculatePerformanceSalary(employee.getBaseSalary(), performanceScore);
        performance.setPerformanceSalary(performanceSalary);
        
        BigDecimal totalSalary = employee.getBaseSalary().add(performanceSalary);
        performance.setTotalSalary(totalSalary);
        
        performance.setCreatedAt(LocalDateTime.now());
        performance.setUpdatedAt(LocalDateTime.now());
        
        shopEmployeePerformanceMapper.insert(performance);
        return performance;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public List<ShopEmployeePerformance> batchCalculatePerformances(Long merchantId, LocalDateTime month) {
        List<ShopEmployee> employees = getEmployeesByMerchantId(merchantId);
        List<ShopEmployeePerformance> results = new ArrayList<>();
        
        for (ShopEmployee employee : employees) {
            try {
                ShopEmployeePerformance performance = calculatePerformance(employee.getId() != null ? employee.getId().longValue() : null, month);
                results.add(performance);
            } catch (Exception e) {
                continue;
            }
        }
        
        return results;
    }

    private double calculatePerformanceScore(Long employeeId, LocalDateTime month) {
        List<ShopEmployeeAttendance> attendances = getAttendanceRecords(
            employeeId, 
            month.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0),
            month.plusMonths(1).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0)
        );
        
        if (attendances.isEmpty()) {
            return 0.0;
        }
        
        long presentCount = attendances.stream().filter(a -> "present".equals(a.getStatus())).count();
        double attendanceRate = (double) presentCount / attendances.size() * 100;
        
        double avgWorkHours = attendances.stream()
            .filter(a -> a.getWorkHours() != null)
            .mapToDouble(r -> r.getWorkHours())
            .average()
            .orElse(8.0);
        
        double score = attendanceRate * 0.6 + Math.min(avgWorkHours / 8.0 * 100, 100) * 0.4;
        return Math.min(score, 100.0);
    }

    private String getPerformanceLevel(double score) {
        if (score >= 90) return "A";
        if (score >= 80) return "B";
        if (score >= 70) return "C";
        if (score >= 60) return "D";
        return "E";
    }

    private BigDecimal calculatePerformanceSalary(BigDecimal baseSalary, double score) {
        double ratio = 0.0;
        if (score >= 90) ratio = 0.3;
        else if (score >= 80) ratio = 0.2;
        else if (score >= 70) ratio = 0.1;
        else if (score >= 60) ratio = 0.05;
        
        return baseSalary.multiply(BigDecimal.valueOf(ratio)).setScale(2, RoundingMode.HALF_UP);
    }

    // ==================== 薪资计算 ====================
    
    @Override
    public BigDecimal calculateEmployeeSalary(Long employeeId, LocalDateTime month) {
        ShopEmployeePerformance performance = getOrCreatePerformance(employeeId, month);
        if (performance == null) {
            return BigDecimal.ZERO;
        }
        return performance.getTotalSalary();
    }

    @Override
    public Map<String, Object> getEmployeeSalaryDetail(Long employeeId, LocalDateTime month) {
        ShopEmployeePerformance performance = getOrCreatePerformance(employeeId, month);
        if (performance == null) {
            throw new ResourceNotFoundException("绩效记录不存在");
        }
        
        Map<String, Object> detail = new HashMap<>();
        detail.put("employeeId", employeeId);
        detail.put("month", month);
        detail.put("baseSalary", performance.getBaseSalary());
        detail.put("performanceSalary", performance.getPerformanceSalary());
        detail.put("bonus", performance.getBonus() != null ? performance.getBonus() : BigDecimal.ZERO);
        detail.put("deduction", performance.getDeduction() != null ? performance.getDeduction() : BigDecimal.ZERO);
        detail.put("totalSalary", performance.getTotalSalary());
        detail.put("performanceScore", performance.getPerformanceScore());
        detail.put("performanceLevel", performance.getPerformanceLevel());
        
        return detail;
    }

    @Override
    public List<Map<String, Object>> batchCalculateSalaries(Long merchantId, LocalDateTime month) {
        List<ShopEmployee> employees = getEmployeesByMerchantId(merchantId);
        List<Map<String, Object>> results = new ArrayList<>();
        
        for (ShopEmployee employee : employees) {
            try {
                Map<String, Object> salaryDetail = getEmployeeSalaryDetail(employee.getId() != null ? employee.getId().longValue() : null, month);
                results.add(salaryDetail);
            } catch (Exception e) {
                continue;
            }
        }
        
        return results;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateBaseSalary(Long employeeId, BigDecimal baseSalary) {
        ShopEmployee employee = shopEmployeeMapper.selectById(employeeId);
        if (employee == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        employee.setBaseSalary(baseSalary);
        employee.setUpdatedAt(LocalDateTime.now());
        shopEmployeeMapper.updateById(employee);
    }

    private ShopEmployeePerformance getOrCreatePerformance(Long employeeId, LocalDateTime month) {
        LambdaQueryWrapper<ShopEmployeePerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopEmployeePerformance::getEmployeeId, employeeId)
                .eq(ShopEmployeePerformance::getAssessmentMonth, month);
        
        List<ShopEmployeePerformance> performances = shopEmployeePerformanceMapper.selectList(wrapper);
        if (!performances.isEmpty()) {
            return performances.get(0);
        }
        
        return calculatePerformance(employeeId, month);
    }
}
