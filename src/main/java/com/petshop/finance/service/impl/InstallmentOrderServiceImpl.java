package com.petshop.finance.service.impl;

import com.petshop.finance.service.InstallmentOrderService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.InstallmentOrder;
import com.petshop.finance.entity.InstallmentPlan;
import com.petshop.finance.entity.InstallmentRepayment;
import com.petshop.finance.mapper.InstallmentOrderMapper;
import com.petshop.finance.mapper.InstallmentPlanMapper;
import com.petshop.finance.service.InstallmentPlanService;
import com.petshop.finance.service.InstallmentRepaymentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * 分期订单服务实现类
 */
@Service
public class InstallmentOrderServiceImpl implements InstallmentOrderService {

    @Resource
    private InstallmentOrderMapper installmentOrderMapper;

    @Resource
    private InstallmentPlanMapper installmentPlanMapper;

    @Resource
    private InstallmentPlanService installmentPlanService;

    @Resource
    private InstallmentRepaymentService installmentRepaymentService;

    @Override
    public InstallmentOrder findById(Integer id) {
        return installmentOrderMapper.selectById(id);
    }

    @Override
    public InstallmentOrder findByOrderNo(String orderNo) {
        return installmentOrderMapper.selectByOrderNo(orderNo);
    }

    @Override
    public List<InstallmentOrder> findByUserId(Integer userId) {
        return installmentOrderMapper.selectByUserId(userId);
    }

    @Override
    public List<InstallmentOrder> findByUserIdAndStatus(Integer userId, String status) {
        return installmentOrderMapper.selectByUserIdAndStatus(userId, status);
    }

    @Override
    public InstallmentOrder findByProductOrderId(Integer productOrderId) {
        return installmentOrderMapper.selectByProductOrderId(productOrderId);
    }

    @Override
    public InstallmentOrder findByAppointmentId(Integer appointmentId) {
        return installmentOrderMapper.selectByAppointmentId(appointmentId);
    }

    @Override
    @Transactional
    public InstallmentOrder createOrder(Integer userId, Integer productOrderId, Integer appointmentId,
                                         Integer planId, BigDecimal totalAmount, BigDecimal downPayment, Integer periods) {
        InstallmentPlan plan = installmentPlanMapper.selectById(planId);
        if (plan == null) {
            throw new RuntimeException("分期方案不存在");
        }

        InstallmentPlanService.InstallmentCalculation calculation = installmentPlanService.calculate(planId, totalAmount, periods);

        InstallmentOrder order = new InstallmentOrder();
        order.setOrderNo(generateOrderNo());
        order.setUserId(userId);
        order.setProductOrderId(productOrderId);
        order.setAppointmentId(appointmentId);
        order.setPlanId(planId);
        order.setTotalAmount(totalAmount);
        order.setDownPayment(downPayment != null ? downPayment : calculation.getDownPayment());
        order.setLoanAmount(calculation.getLoanAmount());
        order.setPeriods(periods);
        order.setInterestRate(calculation.getInterestRate());
        order.setTotalInterest(calculation.getTotalInterest());
        order.setTotalRepayment(calculation.getTotalRepayment());
        order.setMonthlyPayment(calculation.getMonthlyPayment());
        order.setFirstPaymentDate(LocalDate.now().plusMonths(1));
        order.setStatus("pending");
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        installmentOrderMapper.insert(order);

        generateRepaymentPlan(order);

        return order;
    }

    @Override
    @Transactional
    public InstallmentOrder updateStatus(Integer id, String status) {
        InstallmentOrder order = findById(id);
        if (order != null) {
            order.setStatus(status);
            order.setUpdatedAt(LocalDateTime.now());
            installmentOrderMapper.updateById(order);
        }
        return order;
    }

    @Override
    @Transactional
    public InstallmentOrder cancelOrder(Integer id) {
        InstallmentOrder order = findById(id);
        if (order != null) {
            if ("pending".equals(order.getStatus()) || "active".equals(order.getStatus())) {
                order.setStatus("cancelled");
                order.setUpdatedAt(LocalDateTime.now());
                installmentOrderMapper.updateById(order);
            } else {
                throw new RuntimeException("当前订单状态不允许取消");
            }
        }
        return order;
    }

    @Override
    public List<InstallmentRepayment> getRepaymentPlan(Integer orderId) {
        return installmentRepaymentService.findByOrderId(orderId);
    }

    @Override
    @Transactional
    public InstallmentRepayment repay(Integer orderId, Integer repaymentNo, BigDecimal amount) {
        InstallmentOrder order = findById(orderId);
        if (order == null) {
            throw new RuntimeException("分期订单不存在");
        }

        if (!"active".equals(order.getStatus())) {
            throw new RuntimeException("当前订单状态不允许还款");
        }

        InstallmentRepayment repayment = installmentRepaymentService.repay(orderId, repaymentNo, amount);

        List<InstallmentRepayment> repayments = getRepaymentPlan(orderId);
        boolean allPaid = repayments.stream().allMatch(r -> "paid".equals(r.getStatus()));
        if (allPaid) {
            order.setStatus("completed");
            order.setUpdatedAt(LocalDateTime.now());
            installmentOrderMapper.updateById(order);
        }

        return repayment;
    }

    @Override
    public InstallmentOrderDetail getOrderDetail(Integer id) {
        InstallmentOrder order = findById(id);
        if (order == null) {
            return null;
        }

        InstallmentOrderDetail detail = new InstallmentOrderDetail();
        detail.setOrder(order);

        List<InstallmentRepayment> repayments = getRepaymentPlan(id);
        detail.setRepayments(repayments);

        BigDecimal paidAmount = repayments.stream()
                .filter(r -> "paid".equals(r.getStatus()))
                .map(InstallmentRepayment::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        detail.setPaidAmount(paidAmount);

        BigDecimal remainingAmount = order.getTotalRepayment().subtract(paidAmount);
        detail.setRemainingAmount(remainingAmount);

        Integer paidPeriods = (int) repayments.stream()
                .filter(r -> "paid".equals(r.getStatus()))
                .count();
        detail.setPaidPeriods(paidPeriods);
        detail.setRemainingPeriods(order.getPeriods() - paidPeriods);

        return detail;
    }

    @Override
    public int countByUserId(Integer userId) {
        return installmentOrderMapper.countByUserId(userId);
    }

    @Override
    public int countByUserIdAndStatus(Integer userId, String status) {
        return installmentOrderMapper.countByUserIdAndStatus(userId, status);
    }

    /**
     * 生成订单编号
     *
     * @return 订单编号
     */
    private String generateOrderNo() {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "INS" + dateStr + uuid;
    }

    /**
     * 生成还款计划
     *
     * @param order 分期订单
     */
    private void generateRepaymentPlan(InstallmentOrder order) {
        BigDecimal monthlyPayment = order.getMonthlyPayment();
        BigDecimal totalInterest = order.getTotalInterest();
        BigDecimal totalPrincipal = order.getLoanAmount();
        Integer periods = order.getPeriods();

        BigDecimal interestPerPeriod = totalInterest.divide(new BigDecimal(periods), 2, RoundingMode.HALF_UP);
        BigDecimal principalPerPeriod = totalPrincipal.divide(new BigDecimal(periods), 2, RoundingMode.HALF_UP);

        LocalDate dueDate = order.getFirstPaymentDate();

        for (int i = 1; i <= periods; i++) {
            InstallmentRepayment repayment = new InstallmentRepayment();
            repayment.setOrderId(order.getId());
            repayment.setRepaymentNo(i);
            repayment.setRepaymentAmount(monthlyPayment);
            repayment.setPrincipal(principalPerPeriod);
            repayment.setInterest(interestPerPeriod);
            repayment.setDueDate(dueDate);
            repayment.setPaidAmount(BigDecimal.ZERO);
            repayment.setStatus("pending");
            repayment.setOverdueDays(0);
            repayment.setOverdueFee(BigDecimal.ZERO);
            repayment.setCreatedAt(LocalDateTime.now());
            repayment.setUpdatedAt(LocalDateTime.now());

            installmentRepaymentService.create(repayment);

            dueDate = dueDate.plusMonths(1);
        }
    }
}
