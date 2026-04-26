package com.petshop.finance.service;

import com.petshop.finance.entity.InstallmentPlan;

import java.math.BigDecimal;
import java.util.List;

/**
 * 分期方案服务接口
 */
public interface InstallmentPlanService {

    /**
     * 根据ID查询分期方案
     *
     * @param id 分期方案ID
     * @return 分期方案
     */
    InstallmentPlan findById(Integer id);

    /**
     * 查询所有分期方案
     *
     * @return 分期方案列表
     */
    List<InstallmentPlan> findAll();

    /**
     * 根据状态查询分期方案
     *
     * @param status 状态
     * @return 分期方案列表
     */
    List<InstallmentPlan> findByStatus(String status);

    /**
     * 根据金额查询可用的分期方案
     *
     * @param amount 订单金额
     * @return 可用的分期方案列表
     */
    List<InstallmentPlan> findAvailableByAmount(BigDecimal amount);

    /**
     * 根据供应商查询分期方案
     *
     * @param provider 供应商
     * @return 分期方案列表
     */
    List<InstallmentPlan> findByProvider(String provider);

    /**
     * 创建分期方案
     *
     * @param plan 分期方案
     * @return 创建后的分期方案
     */
    InstallmentPlan create(InstallmentPlan plan);

    /**
     * 更新分期方案
     *
     * @param plan 分期方案
     * @return 更新后的分期方案
     */
    InstallmentPlan update(InstallmentPlan plan);

    /**
     * 删除分期方案
     *
     * @param id 分期方案ID
     */
    void delete(Integer id);

    /**
     * 启用分期方案
     *
     * @param id 分期方案ID
     * @return 更新后的分期方案
     */
    InstallmentPlan enable(Integer id);

    /**
     * 禁用分期方案
     *
     * @param id 分期方案ID
     * @return 更新后的分期方案
     */
    InstallmentPlan disable(Integer id);

    /**
     * 计算分期详情
     *
     * @param planId 分期方案ID
     * @param amount 贷款金额
     * @param periods 分期期数
     * @return 分期计算结果
     */
    InstallmentCalculation calculate(Integer planId, BigDecimal amount, Integer periods);

    /**
     * 分期计算结果
     */
    class InstallmentCalculation {
        private BigDecimal totalAmount;
        private BigDecimal downPayment;
        private BigDecimal loanAmount;
        private BigDecimal interestRate;
        private BigDecimal totalInterest;
        private BigDecimal totalRepayment;
        private BigDecimal monthlyPayment;
        private Integer periods;

        public BigDecimal getTotalAmount() {
            return totalAmount;
        }

        public void setTotalAmount(BigDecimal totalAmount) {
            this.totalAmount = totalAmount;
        }

        public BigDecimal getDownPayment() {
            return downPayment;
        }

        public void setDownPayment(BigDecimal downPayment) {
            this.downPayment = downPayment;
        }

        public BigDecimal getLoanAmount() {
            return loanAmount;
        }

        public void setLoanAmount(BigDecimal loanAmount) {
            this.loanAmount = loanAmount;
        }

        public BigDecimal getInterestRate() {
            return interestRate;
        }

        public void setInterestRate(BigDecimal interestRate) {
            this.interestRate = interestRate;
        }

        public BigDecimal getTotalInterest() {
            return totalInterest;
        }

        public void setTotalInterest(BigDecimal totalInterest) {
            this.totalInterest = totalInterest;
        }

        public BigDecimal getTotalRepayment() {
            return totalRepayment;
        }

        public void setTotalRepayment(BigDecimal totalRepayment) {
            this.totalRepayment = totalRepayment;
        }

        public BigDecimal getMonthlyPayment() {
            return monthlyPayment;
        }

        public void setMonthlyPayment(BigDecimal monthlyPayment) {
            this.monthlyPayment = monthlyPayment;
        }

        public Integer getPeriods() {
            return periods;
        }

        public void setPeriods(Integer periods) {
            this.periods = periods;
        }
    }
}
