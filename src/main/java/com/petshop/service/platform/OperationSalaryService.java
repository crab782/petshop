package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.OperationSalaryCalculateRequest;
import com.petshop.entity.OperationSalary;
import com.petshop.entity.OperationUser;
import com.petshop.mapper.OperationSalaryMapper;
import com.petshop.mapper.OperationUserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OperationSalaryService {

    @Autowired
    private OperationSalaryMapper operationSalaryMapper;

    @Autowired
    private OperationUserMapper operationUserMapper;

    public Page<OperationSalary> getSalaries(Integer userId, String salaryMonth, 
                                             String paymentStatus, int page, int pageSize) {
        Page<OperationSalary> salaryPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        
        if (userId != null) {
            wrapper.eq(OperationSalary::getUserId, userId);
        }
        
        if (salaryMonth != null && !salaryMonth.trim().isEmpty()) {
            wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        }
        
        if (paymentStatus != null && !paymentStatus.trim().isEmpty()) {
            wrapper.eq(OperationSalary::getPaymentStatus, paymentStatus);
        }
        
        wrapper.orderByDesc(OperationSalary::getSalaryMonth);
        wrapper.orderByDesc(OperationSalary::getId);
        return operationSalaryMapper.selectPage(salaryPage, wrapper);
    }

    public OperationSalary findById(Integer id) {
        OperationSalary salary = operationSalaryMapper.selectById(id);
        if (salary != null) {
            OperationUser user = operationUserMapper.selectById(salary.getUserId());
            salary.setUser(user);
        }
        return salary;
    }

    public OperationSalary getByUserIdAndMonth(Integer userId, String salaryMonth) {
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationSalary::getUserId, userId);
        wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        OperationSalary salary = operationSalaryMapper.selectOne(wrapper);
        
        if (salary != null) {
            OperationUser user = operationUserMapper.selectById(salary.getUserId());
            salary.setUser(user);
        }
        return salary;
    }

    @Transactional
    public OperationSalary calculateSalary(OperationSalaryCalculateRequest request) {
        OperationSalary existing = getByUserIdAndMonth(request.getUserId(), request.getSalaryMonth());
        
        if (existing != null) {
            throw new RuntimeException("该月份薪资已计算");
        }
        
        OperationSalary salary = new OperationSalary();
        salary.setUserId(request.getUserId());
        salary.setSalaryMonth(request.getSalaryMonth());
        salary.setBaseSalary(request.getBaseSalary());
        salary.setPerformanceSalary(request.getPerformanceSalary());
        salary.setBonus(request.getBonus());
        salary.setDeduction(request.getDeduction());
        salary.setSocialSecurity(request.getSocialSecurity());
        salary.setTax(request.getTax());
        
        BigDecimal actualSalary = request.getBaseSalary()
                .add(request.getPerformanceSalary())
                .add(request.getBonus())
                .subtract(request.getDeduction())
                .subtract(request.getSocialSecurity())
                .subtract(request.getTax());
        salary.setActualSalary(actualSalary);
        
        salary.setPaymentStatus("pending");
        salary.setRemark(request.getRemark());
        salary.setCreatedAt(LocalDateTime.now());
        salary.setUpdatedAt(LocalDateTime.now());
        
        operationSalaryMapper.insert(salary);
        return salary;
    }

    @Transactional
    public OperationSalary updateSalarySettings(Integer userId, String salaryMonth,
                                                BigDecimal baseSalary, BigDecimal performanceSalaryRatio,
                                                BigDecimal socialSecurityRatio, BigDecimal taxRatio) {
        OperationSalary salary = getByUserIdAndMonth(userId, salaryMonth);
        
        if (salary == null) {
            throw new RuntimeException("该月份薪资记录不存在");
        }
        
        salary.setBaseSalary(baseSalary);
        
        BigDecimal performanceSalary = baseSalary.multiply(performanceSalaryRatio);
        salary.setPerformanceSalary(performanceSalary);
        
        BigDecimal socialSecurity = baseSalary.multiply(socialSecurityRatio);
        salary.setSocialSecurity(socialSecurity);
        
        BigDecimal tax = baseSalary.multiply(taxRatio);
        salary.setTax(tax);
        
        BigDecimal actualSalary = baseSalary
                .add(performanceSalary)
                .add(salary.getBonus() != null ? salary.getBonus() : BigDecimal.ZERO)
                .subtract(salary.getDeduction() != null ? salary.getDeduction() : BigDecimal.ZERO)
                .subtract(socialSecurity)
                .subtract(tax);
        salary.setActualSalary(actualSalary);
        
        salary.setUpdatedAt(LocalDateTime.now());
        operationSalaryMapper.updateById(salary);
        return salary;
    }

    @Transactional
    public OperationSalary paySalary(Integer id) {
        OperationSalary salary = operationSalaryMapper.selectById(id);
        if (salary == null) {
            throw new RuntimeException("薪资记录不存在");
        }
        
        salary.setPaymentStatus("paid");
        salary.setPaymentDate(LocalDate.now());
        salary.setUpdatedAt(LocalDateTime.now());
        operationSalaryMapper.updateById(salary);
        return salary;
    }

    public List<OperationSalary> getByUserId(Integer userId) {
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationSalary::getUserId, userId);
        wrapper.orderByDesc(OperationSalary::getSalaryMonth);
        return operationSalaryMapper.selectList(wrapper);
    }

    public SalaryStats getStats(String salaryMonth) {
        LambdaQueryWrapper<OperationSalary> wrapper = new LambdaQueryWrapper<>();
        if (salaryMonth != null && !salaryMonth.trim().isEmpty()) {
            wrapper.eq(OperationSalary::getSalaryMonth, salaryMonth);
        }
        
        List<OperationSalary> salaries = operationSalaryMapper.selectList(wrapper);
        
        SalaryStats stats = new SalaryStats();
        stats.setTotalEmployees(salaries.size());
        
        BigDecimal totalBaseSalary = BigDecimal.ZERO;
        BigDecimal totalPerformanceSalary = BigDecimal.ZERO;
        BigDecimal totalBonus = BigDecimal.ZERO;
        BigDecimal totalDeduction = BigDecimal.ZERO;
        BigDecimal totalActualSalary = BigDecimal.ZERO;
        
        for (OperationSalary salary : salaries) {
            totalBaseSalary = totalBaseSalary.add(salary.getBaseSalary() != null ? salary.getBaseSalary() : BigDecimal.ZERO);
            totalPerformanceSalary = totalPerformanceSalary.add(salary.getPerformanceSalary() != null ? salary.getPerformanceSalary() : BigDecimal.ZERO);
            totalBonus = totalBonus.add(salary.getBonus() != null ? salary.getBonus() : BigDecimal.ZERO);
            totalDeduction = totalDeduction.add(salary.getDeduction() != null ? salary.getDeduction() : BigDecimal.ZERO);
            totalActualSalary = totalActualSalary.add(salary.getActualSalary() != null ? salary.getActualSalary() : BigDecimal.ZERO);
        }
        
        stats.setTotalBaseSalary(totalBaseSalary);
        stats.setTotalPerformanceSalary(totalPerformanceSalary);
        stats.setTotalBonus(totalBonus);
        stats.setTotalDeduction(totalDeduction);
        stats.setTotalActualSalary(totalActualSalary);
        
        long paidCount = salaries.stream()
                .filter(s -> "paid".equals(s.getPaymentStatus()))
                .count();
        stats.setPaidCount((int) paidCount);
        stats.setUnpaidCount(salaries.size() - (int) paidCount);
        
        return stats;
    }

    @lombok.Data
    public static class SalaryStats {
        private int totalEmployees;
        private BigDecimal totalBaseSalary;
        private BigDecimal totalPerformanceSalary;
        private BigDecimal totalBonus;
        private BigDecimal totalDeduction;
        private BigDecimal totalActualSalary;
        private int paidCount;
        private int unpaidCount;
    }
}
