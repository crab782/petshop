package com.petshop.finance.service.impl;

import com.petshop.finance.service.InstallmentRepaymentService;

import com.petshop.finance.entity.InstallmentRepayment;
import com.petshop.finance.mapper.InstallmentRepaymentMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * 分期还款服务实现类
 */
@Service
public class InstallmentRepaymentServiceImpl implements InstallmentRepaymentService {

    private static final BigDecimal OVERDUE_RATE = new BigDecimal("0.0005");

    private static final BigDecimal MAX_OVERDUE_RATE = new BigDecimal("0.10");

    @Resource
    private InstallmentRepaymentMapper installmentRepaymentMapper;

    @Override
    public InstallmentRepayment findById(Integer id) {
        return installmentRepaymentMapper.selectById(id);
    }

    @Override
    public List<InstallmentRepayment> findByOrderId(Integer orderId) {
        return installmentRepaymentMapper.selectByOrderId(orderId);
    }

    @Override
    public InstallmentRepayment findByOrderIdAndRepaymentNo(Integer orderId, Integer repaymentNo) {
        return installmentRepaymentMapper.selectByOrderIdAndRepaymentNo(orderId, repaymentNo);
    }

    @Override
    public InstallmentRepayment create(InstallmentRepayment repayment) {
        repayment.setCreatedAt(LocalDateTime.now());
        repayment.setUpdatedAt(LocalDateTime.now());
        installmentRepaymentMapper.insert(repayment);
        return repayment;
    }

    @Override
    @Transactional
    public InstallmentRepayment repay(Integer orderId, Integer repaymentNo, BigDecimal amount) {
        InstallmentRepayment repayment = findByOrderIdAndRepaymentNo(orderId, repaymentNo);
        if (repayment == null) {
            throw new RuntimeException("还款记录不存在");
        }

        if ("paid".equals(repayment.getStatus())) {
            throw new RuntimeException("该期已还款");
        }

        BigDecimal requiredAmount = repayment.getRepaymentAmount();
        if ("overdue".equals(repayment.getStatus())) {
            requiredAmount = requiredAmount.add(repayment.getOverdueFee());
        }

        if (amount.compareTo(requiredAmount) < 0) {
            throw new RuntimeException("还款金额不足，需还款: " + requiredAmount);
        }

        repayment.setStatus("paid");
        repayment.setPaidAmount(amount);
        repayment.setPaidDate(LocalDate.now());
        repayment.setUpdatedAt(LocalDateTime.now());
        installmentRepaymentMapper.updateById(repayment);

        return repayment;
    }

    @Override
    public List<InstallmentRepayment> findOverdueRepayments() {
        return installmentRepaymentMapper.selectOverdueRepayments(LocalDate.now());
    }

    @Override
    @Transactional
    public InstallmentRepayment updateOverdueStatus(Integer id) {
        InstallmentRepayment repayment = findById(id);
        if (repayment == null) {
            return null;
        }

        if (!"pending".equals(repayment.getStatus())) {
            return repayment;
        }

        LocalDate today = LocalDate.now();
        if (repayment.getDueDate().isBefore(today)) {
            long overdueDays = ChronoUnit.DAYS.between(repayment.getDueDate(), today);
            BigDecimal overdueFee = calculateOverdueFee(repayment.getRepaymentAmount(), (int) overdueDays);

            repayment.setOverdueDays((int) overdueDays);
            repayment.setOverdueFee(overdueFee);
            repayment.setStatus("overdue");
            repayment.setUpdatedAt(LocalDateTime.now());
            installmentRepaymentMapper.updateById(repayment);
        }

        return repayment;
    }

    @Override
    @Transactional
    public int batchUpdateOverdueStatus() {
        List<InstallmentRepayment> overdueRepayments = findOverdueRepayments();
        int count = 0;
        for (InstallmentRepayment repayment : overdueRepayments) {
            updateOverdueStatus(repayment.getId());
            count++;
        }
        return count;
    }

    @Override
    public BigDecimal calculateOverdueFee(BigDecimal repaymentAmount, Integer overdueDays) {
        if (overdueDays <= 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal dailyRate = OVERDUE_RATE;
        BigDecimal totalRate = dailyRate.multiply(new BigDecimal(overdueDays));

        if (totalRate.compareTo(MAX_OVERDUE_RATE) > 0) {
            totalRate = MAX_OVERDUE_RATE;
        }

        return repaymentAmount.multiply(totalRate).setScale(2, RoundingMode.HALF_UP);
    }

    @Override
    public List<InstallmentRepayment> findPendingRepaymentsByUserId(Integer userId) {
        return installmentRepaymentMapper.selectPendingRepaymentsByUserId(userId);
    }

    @Override
    public BigDecimal sumPaidAmount(Integer orderId) {
        return installmentRepaymentMapper.sumPaidAmountByOrderId(orderId);
    }

    @Override
    public BigDecimal sumOverdueAmount(Integer orderId) {
        return installmentRepaymentMapper.sumOverdueAmountByOrderId(orderId);
    }

    @Override
    public NextRepaymentInfo getNextRepayment(Integer orderId) {
        List<InstallmentRepayment> repayments = findByOrderId(orderId);
        for (InstallmentRepayment repayment : repayments) {
            if ("pending".equals(repayment.getStatus()) || "overdue".equals(repayment.getStatus())) {
                NextRepaymentInfo info = new NextRepaymentInfo();
                info.setRepaymentNo(repayment.getRepaymentNo());
                info.setRepaymentAmount(repayment.getRepaymentAmount());
                info.setDueDate(repayment.getDueDate());
                info.setOverdueDays(repayment.getOverdueDays());
                info.setOverdueFee(repayment.getOverdueFee());
                return info;
            }
        }
        return null;
    }
}
