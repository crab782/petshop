package com.petshop.finance.service.impl;

import com.petshop.finance.service.InstallmentPlanService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.InstallmentPlan;
import com.petshop.finance.mapper.InstallmentPlanMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

/**
 * 分期方案服务实现类
 */
@Service
public class InstallmentPlanServiceImpl implements InstallmentPlanService {

    @Resource
    private InstallmentPlanMapper installmentPlanMapper;

    @Override
    public InstallmentPlan findById(Integer id) {
        return installmentPlanMapper.selectById(id);
    }

    @Override
    public List<InstallmentPlan> findAll() {
        return installmentPlanMapper.selectList(new LambdaQueryWrapper<InstallmentPlan>()
                .orderByDesc(InstallmentPlan::getCreatedAt));
    }

    @Override
    public List<InstallmentPlan> findByStatus(String status) {
        return installmentPlanMapper.selectByStatus(status);
    }

    @Override
    public List<InstallmentPlan> findAvailableByAmount(BigDecimal amount) {
        return installmentPlanMapper.selectAvailableByAmount(amount);
    }

    @Override
    public List<InstallmentPlan> findByProvider(String provider) {
        return installmentPlanMapper.selectByProvider(provider);
    }

    @Override
    @Transactional
    public InstallmentPlan create(InstallmentPlan plan) {
        plan.setStatus("enabled");
        plan.setCreatedAt(LocalDateTime.now());
        plan.setUpdatedAt(LocalDateTime.now());
        installmentPlanMapper.insert(plan);
        return plan;
    }

    @Override
    @Transactional
    public InstallmentPlan update(InstallmentPlan plan) {
        plan.setUpdatedAt(LocalDateTime.now());
        installmentPlanMapper.updateById(plan);
        return plan;
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        installmentPlanMapper.deleteById(id);
    }

    @Override
    @Transactional
    public InstallmentPlan enable(Integer id) {
        InstallmentPlan plan = findById(id);
        if (plan != null) {
            plan.setStatus("enabled");
            plan.setUpdatedAt(LocalDateTime.now());
            installmentPlanMapper.updateById(plan);
        }
        return plan;
    }

    @Override
    @Transactional
    public InstallmentPlan disable(Integer id) {
        InstallmentPlan plan = findById(id);
        if (plan != null) {
            plan.setStatus("disabled");
            plan.setUpdatedAt(LocalDateTime.now());
            installmentPlanMapper.updateById(plan);
        }
        return plan;
    }

    @Override
    public InstallmentCalculation calculate(Integer planId, BigDecimal amount, Integer periods) {
        InstallmentPlan plan = findById(planId);
        if (plan == null) {
            throw new RuntimeException("分期方案不存在");
        }

        InstallmentCalculation result = new InstallmentCalculation();
        result.setTotalAmount(amount);
        result.setPeriods(periods);

        BigDecimal downPaymentRate = new BigDecimal("0.1");
        BigDecimal downPayment = amount.multiply(downPaymentRate).setScale(2, RoundingMode.HALF_UP);
        result.setDownPayment(downPayment);

        BigDecimal loanAmount = amount.subtract(downPayment);
        result.setLoanAmount(loanAmount);

        String interestRatesStr = plan.getInterestRates();
        List<String> ratesList = Arrays.asList(interestRatesStr.split(","));
        BigDecimal interestRate = getInterestRateByPeriods(ratesList, periods);
        result.setInterestRate(interestRate);

        BigDecimal monthlyRate = interestRate.divide(new BigDecimal("12"), 10, RoundingMode.HALF_UP);
        BigDecimal totalInterest = loanAmount.multiply(monthlyRate).multiply(new BigDecimal(periods))
                .setScale(2, RoundingMode.HALF_UP);
        result.setTotalInterest(totalInterest);

        BigDecimal totalRepayment = loanAmount.add(totalInterest);
        result.setTotalRepayment(totalRepayment);

        BigDecimal monthlyPayment = totalRepayment.divide(new BigDecimal(periods), 2, RoundingMode.HALF_UP);
        result.setMonthlyPayment(monthlyPayment);

        return result;
    }

    /**
     * 根据期数获取对应的利率
     *
     * @param ratesList 利率列表
     * @param periods 期数
     * @return 利率
     */
    private BigDecimal getInterestRateByPeriods(List<String> ratesList, Integer periods) {
        for (String rateStr : ratesList) {
            String[] parts = rateStr.split(":");
            if (parts.length == 2) {
                Integer period = Integer.parseInt(parts[0].trim());
                if (period.equals(periods)) {
                    return new BigDecimal(parts[1].trim());
                }
            }
        }
        return new BigDecimal("0.006");
    }
}
