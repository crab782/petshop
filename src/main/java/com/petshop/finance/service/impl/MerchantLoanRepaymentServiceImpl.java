package com.petshop.finance.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.MerchantLoan;
import com.petshop.finance.entity.MerchantLoanRepayment;
import com.petshop.finance.mapper.MerchantLoanMapper;
import com.petshop.finance.mapper.MerchantLoanRepaymentMapper;
import com.petshop.finance.service.MerchantLoanRepaymentService;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 商户贷款还款服务实现类
 * 实现还款记录的业务逻辑操作
 */
@Service
public class MerchantLoanRepaymentServiceImpl implements MerchantLoanRepaymentService {

    @Resource
    private MerchantLoanRepaymentMapper merchantLoanRepaymentMapper;

    @Resource
    private MerchantLoanMapper merchantLoanMapper;

    private static final BigDecimal OVERDUE_FEE_RATE = BigDecimal.valueOf(0.0005);

    @Override
    public MerchantLoanRepayment findById(Integer id) {
        return merchantLoanRepaymentMapper.selectById(id);
    }

    @Override
    public List<MerchantLoanRepayment> findByLoanId(Integer loanId) {
        return merchantLoanRepaymentMapper.selectByLoanId(loanId);
    }

    @Override
    public Page<MerchantLoanRepayment> findByLoanId(Integer loanId, Pageable pageable) {
        Page<MerchantLoanRepayment> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.orderByAsc(MerchantLoanRepayment::getRepaymentNo);
        Page<MerchantLoanRepayment> result = merchantLoanRepaymentMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public MerchantLoanRepayment findByLoanIdAndRepaymentNo(Integer loanId, Integer repaymentNo) {
        return merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(loanId, repaymentNo);
    }

    @Override
    public List<MerchantLoanRepayment> findByLoanIdAndStatus(Integer loanId, String status) {
        return merchantLoanRepaymentMapper.selectByLoanIdAndStatus(loanId, status);
    }

    @Override
    public MerchantLoanRepayment getNextPendingRepayment(Integer loanId) {
        return merchantLoanRepaymentMapper.selectNextPendingRepayment(loanId);
    }

    @Override
    public BigDecimal calculateOverdueFee(Integer repaymentId) {
        MerchantLoanRepayment repayment = merchantLoanRepaymentMapper.selectById(repaymentId);
        if (repayment == null) {
            throw new RuntimeException("还款记录不存在");
        }

        if (repayment.getPaidDate() != null) {
            return BigDecimal.ZERO;
        }

        LocalDate today = LocalDate.now();
        if (!repayment.getDueDate().isBefore(today)) {
            return BigDecimal.ZERO;
        }

        long overdueDays = ChronoUnit.DAYS.between(repayment.getDueDate(), today);
        BigDecimal dailyFee = repayment.getRepaymentAmount().multiply(OVERDUE_FEE_RATE);
        return dailyFee.multiply(BigDecimal.valueOf(overdueDays)).setScale(2, RoundingMode.HALF_UP);
    }

    @Override
    @Transactional
    public MerchantLoanRepayment updateOverdueStatus(Integer repaymentId) {
        MerchantLoanRepayment repayment = merchantLoanRepaymentMapper.selectById(repaymentId);
        if (repayment == null) {
            throw new RuntimeException("还款记录不存在");
        }

        if ("paid".equals(repayment.getStatus())) {
            return repayment;
        }

        LocalDate today = LocalDate.now();
        if (repayment.getDueDate().isBefore(today)) {
            long overdueDays = ChronoUnit.DAYS.between(repayment.getDueDate(), today);
            repayment.setOverdueDays((int) overdueDays);

            MerchantLoan loan = merchantLoanMapper.selectById(repayment.getLoanId());
            BigDecimal dailyRate = BigDecimal.ZERO;
            if (loan != null && loan.getInterestRate() != null) {
                dailyRate = loan.getInterestRate().divide(BigDecimal.valueOf(365), 10, RoundingMode.HALF_UP);
            }

            BigDecimal overdueFee = repayment.getRepaymentAmount()
                    .multiply(dailyRate)
                    .multiply(BigDecimal.valueOf(overdueDays))
                    .multiply(BigDecimal.valueOf(1.5))
                    .setScale(2, RoundingMode.HALF_UP);
            repayment.setOverdueFee(overdueFee);
            repayment.setStatus("overdue");

            merchantLoanRepaymentMapper.updateById(repayment);
        }

        return repayment;
    }

    @Override
    @Transactional
    public int batchUpdateOverdueStatus() {
        List<MerchantLoanRepayment> pendingRepayments = merchantLoanRepaymentMapper.selectByLoanIdAndStatus(null, "pending");
        int count = 0;

        for (MerchantLoanRepayment repayment : pendingRepayments) {
            try {
                updateOverdueStatus(repayment.getId());
                count++;
            } catch (Exception e) {
                continue;
            }
        }

        return count;
    }

    @Override
    public List<MerchantLoanRepayment> getOverdueRepayments() {
        return merchantLoanRepaymentMapper.selectOverdueRepayments();
    }

    @Override
    public List<MerchantLoanRepayment> getUpcomingDueRepayments(Integer days) {
        return merchantLoanRepaymentMapper.selectUpcomingDueRepayments(days);
    }

    @Override
    public Map<String, Object> getRepaymentStats(Integer loanId) {
        Map<String, Object> stats = new HashMap<>();

        List<MerchantLoanRepayment> allRepayments = findByLoanId(loanId);
        int total = allRepayments.size();
        long paid = allRepayments.stream().filter(r -> "paid".equals(r.getStatus())).count();
        long pending = allRepayments.stream().filter(r -> "pending".equals(r.getStatus())).count();
        long overdue = allRepayments.stream().filter(r -> "overdue".equals(r.getStatus())).count();

        stats.put("total", total);
        stats.put("paid", paid);
        stats.put("pending", pending);
        stats.put("overdue", overdue);

        BigDecimal totalPaid = getTotalPaidAmount(loanId);
        BigDecimal remainingAmount = getRemainingAmount(loanId);
        BigDecimal totalOverdueFee = merchantLoanRepaymentMapper.sumOverdueFeeByLoanId(loanId);

        stats.put("totalPaid", totalPaid != null ? totalPaid : BigDecimal.ZERO);
        stats.put("remainingAmount", remainingAmount);
        stats.put("totalOverdueFee", totalOverdueFee != null ? totalOverdueFee : BigDecimal.ZERO);

        return stats;
    }

    @Override
    public BigDecimal getTotalPaidAmount(Integer loanId) {
        BigDecimal total = merchantLoanRepaymentMapper.sumPaidAmountByLoanId(loanId);
        return total != null ? total : BigDecimal.ZERO;
    }

    @Override
    public BigDecimal getRemainingAmount(Integer loanId) {
        List<MerchantLoanRepayment> pendingRepayments = findByLoanIdAndStatus(loanId, "pending");
        List<MerchantLoanRepayment> overdueRepayments = findByLoanIdAndStatus(loanId, "overdue");

        BigDecimal remaining = BigDecimal.ZERO;
        for (MerchantLoanRepayment repayment : pendingRepayments) {
            remaining = remaining.add(repayment.getRepaymentAmount()).add(repayment.getOverdueFee());
        }
        for (MerchantLoanRepayment repayment : overdueRepayments) {
            remaining = remaining.add(repayment.getRepaymentAmount()).add(repayment.getOverdueFee());
        }

        return remaining;
    }

    @Override
    public Page<MerchantLoanRepayment> getMerchantRepayments(Integer merchantId, Pageable pageable) {
        Page<MerchantLoanRepayment> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());

        LambdaQueryWrapper<MerchantLoan> loanWrapper = new LambdaQueryWrapper<>();
        loanWrapper.eq(MerchantLoan::getMerchantId, merchantId);
        List<MerchantLoan> loans = merchantLoanMapper.selectList(loanWrapper);

        if (loans.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }

        List<Integer> loanIds = loans.stream().map(MerchantLoan::getId).toList();

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(MerchantLoanRepayment::getLoanId, loanIds);
        wrapper.orderByDesc(MerchantLoanRepayment::getCreatedAt);

        Page<MerchantLoanRepayment> result = merchantLoanRepaymentMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public Map<String, Object> getMerchantRepaymentStats(Integer merchantId) {
        Map<String, Object> stats = new HashMap<>();

        LambdaQueryWrapper<MerchantLoan> loanWrapper = new LambdaQueryWrapper<>();
        loanWrapper.eq(MerchantLoan::getMerchantId, merchantId);
        List<MerchantLoan> loans = merchantLoanMapper.selectList(loanWrapper);

        if (loans.isEmpty()) {
            stats.put("totalRepayments", 0);
            stats.put("paidRepayments", 0);
            stats.put("pendingRepayments", 0);
            stats.put("overdueRepayments", 0);
            stats.put("totalPaidAmount", BigDecimal.ZERO);
            stats.put("totalOverdueFee", BigDecimal.ZERO);
            return stats;
        }

        List<Integer> loanIds = loans.stream().map(MerchantLoan::getId).toList();

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(MerchantLoanRepayment::getLoanId, loanIds);
        List<MerchantLoanRepayment> allRepayments = merchantLoanRepaymentMapper.selectList(wrapper);

        long paid = allRepayments.stream().filter(r -> "paid".equals(r.getStatus())).count();
        long pending = allRepayments.stream().filter(r -> "pending".equals(r.getStatus())).count();
        long overdue = allRepayments.stream().filter(r -> "overdue".equals(r.getStatus())).count();

        stats.put("totalRepayments", allRepayments.size());
        stats.put("paidRepayments", paid);
        stats.put("pendingRepayments", pending);
        stats.put("overdueRepayments", overdue);

        BigDecimal totalPaid = allRepayments.stream()
                .filter(r -> "paid".equals(r.getStatus()))
                .map(MerchantLoanRepayment::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalOverdueFee = allRepayments.stream()
                .map(MerchantLoanRepayment::getOverdueFee)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.put("totalPaidAmount", totalPaid);
        stats.put("totalOverdueFee", totalOverdueFee);

        return stats;
    }
}
