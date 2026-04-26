package com.petshop.finance.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.MerchantLoan;
import com.petshop.finance.entity.MerchantLoanApplication;
import com.petshop.finance.entity.MerchantLoanRepayment;
import com.petshop.finance.mapper.MerchantLoanApplicationMapper;
import com.petshop.finance.mapper.MerchantLoanMapper;
import com.petshop.finance.mapper.MerchantLoanRepaymentMapper;
import com.petshop.finance.service.MerchantLoanService;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 商户贷款服务实现类
 * 实现贷款的业务逻辑操作
 */
@Service
public class MerchantLoanServiceImpl implements MerchantLoanService {

    @Resource
    private MerchantLoanMapper merchantLoanMapper;

    @Resource
    private MerchantLoanApplicationMapper merchantLoanApplicationMapper;

    @Resource
    private MerchantLoanRepaymentMapper merchantLoanRepaymentMapper;

    @Override
    public MerchantLoan findById(Integer id) {
        return merchantLoanMapper.selectById(id);
    }

    @Override
    public MerchantLoan findByLoanNo(String loanNo) {
        return merchantLoanMapper.selectByLoanNo(loanNo);
    }

    @Override
    public List<MerchantLoan> findByMerchantId(Integer merchantId) {
        return merchantLoanMapper.selectByMerchantId(merchantId);
    }

    @Override
    public Page<MerchantLoan> findByMerchantId(Integer merchantId, Pageable pageable) {
        Page<MerchantLoan> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantLoan> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoan::getMerchantId, merchantId);
        wrapper.orderByDesc(MerchantLoan::getCreatedAt);
        Page<MerchantLoan> result = merchantLoanMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public Page<MerchantLoan> searchLoans(
            Integer merchantId,
            String status,
            String loanNo,
            Pageable pageable) {
        Page<MerchantLoan> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantLoan> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(MerchantLoan::getMerchantId, merchantId);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(MerchantLoan::getStatus, status);
        }
        if (loanNo != null && !loanNo.trim().isEmpty()) {
            wrapper.like(MerchantLoan::getLoanNo, loanNo);
        }

        wrapper.orderByDesc(MerchantLoan::getCreatedAt);
        Page<MerchantLoan> result = merchantLoanMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @Transactional
    public MerchantLoan disburse(Integer applicationId) {
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"approved".equals(application.getStatus())) {
            throw new RuntimeException("贷款申请未通过审核，无法发放");
        }

        MerchantLoan existingLoan = merchantLoanMapper.selectByApplicationId(applicationId);
        if (existingLoan != null) {
            throw new RuntimeException("该申请已发放贷款");
        }

        MerchantLoan loan = new MerchantLoan();
        loan.setLoanNo(generateLoanNo());
        loan.setApplicationId(applicationId);
        loan.setMerchantId(application.getMerchantId());
        loan.setLoanAmount(application.getApprovedAmount());
        loan.setPeriod(application.getApprovedPeriod());
        loan.setInterestRate(application.getInterestRate());

        BigDecimal totalRepayment = calculateTotalRepayment(
                application.getApprovedAmount(),
                application.getInterestRate(),
                application.getApprovedPeriod());
        loan.setTotalRepayment(totalRepayment);

        BigDecimal monthlyPayment = calculateMonthlyPayment(
                application.getApprovedAmount(),
                application.getInterestRate(),
                application.getApprovedPeriod());
        loan.setMonthlyPayment(monthlyPayment);

        loan.setFirstPaymentDate(LocalDate.now().plusMonths(1));
        loan.setStatus("active");
        loan.setDisbursedAt(LocalDateTime.now());

        merchantLoanMapper.insert(loan);

        application.setStatus("disbursed");
        application.setDisbursedAt(LocalDateTime.now());
        merchantLoanApplicationMapper.updateById(application);

        generateRepaymentPlan(loan.getId());

        return loan;
    }

    @Override
    @Transactional
    public List<MerchantLoanRepayment> generateRepaymentPlan(Integer loanId) {
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        LambdaQueryWrapper<MerchantLoanRepayment> deleteWrapper = new LambdaQueryWrapper<>();
        deleteWrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        merchantLoanRepaymentMapper.delete(deleteWrapper);

        List<MerchantLoanRepayment> planList = new ArrayList<>();
        BigDecimal remainingPrincipal = loan.getLoanAmount();
        BigDecimal monthlyRate = loan.getInterestRate().divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP);
        BigDecimal monthlyPayment = loan.getMonthlyPayment();

        for (int i = 1; i <= loan.getPeriod(); i++) {
            MerchantLoanRepayment repayment = new MerchantLoanRepayment();
            repayment.setLoanId(loanId);
            repayment.setRepaymentNo(i);

            BigDecimal interest = remainingPrincipal.multiply(monthlyRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal principal = monthlyPayment.subtract(interest);

            if (i == loan.getPeriod()) {
                principal = remainingPrincipal;
                interest = remainingPrincipal.multiply(monthlyRate).setScale(2, RoundingMode.HALF_UP);
                repayment.setRepaymentAmount(principal.add(interest));
            } else {
                repayment.setRepaymentAmount(monthlyPayment);
            }

            repayment.setPrincipal(principal);
            repayment.setInterest(interest);
            repayment.setDueDate(loan.getFirstPaymentDate().plusMonths(i - 1));
            repayment.setPaidAmount(BigDecimal.ZERO);
            repayment.setStatus("pending");
            repayment.setOverdueDays(0);
            repayment.setOverdueFee(BigDecimal.ZERO);

            planList.add(repayment);
            merchantLoanRepaymentMapper.insert(repayment);

            remainingPrincipal = remainingPrincipal.subtract(principal);
        }

        return planList;
    }

    @Override
    public Map<String, Object> getLoanDetail(Integer loanId) {
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        Map<String, Object> detail = new HashMap<>();
        detail.put("loan", loan);
        detail.put("repaymentPlan", getRepaymentPlan(loanId));

        List<MerchantLoanRepayment> paidRepayments = merchantLoanRepaymentMapper.selectByLoanIdAndStatus(loanId, "paid");
        BigDecimal totalPaid = paidRepayments.stream()
                .map(MerchantLoanRepayment::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        detail.put("totalPaid", totalPaid);

        BigDecimal remainingAmount = loan.getTotalRepayment().subtract(totalPaid);
        detail.put("remainingAmount", remainingAmount);

        long paidCount = paidRepayments.size();
        long pendingCount = loan.getPeriod() - paidCount;
        detail.put("paidCount", paidCount);
        detail.put("pendingCount", pendingCount);

        return detail;
    }

    @Override
    public List<MerchantLoanRepayment> getRepaymentPlan(Integer loanId) {
        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.orderByAsc(MerchantLoanRepayment::getRepaymentNo);
        return merchantLoanRepaymentMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public MerchantLoanRepayment repay(Integer loanId, BigDecimal amount, Integer repaymentNo) {
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        if (!"active".equals(loan.getStatus())) {
            throw new RuntimeException("贷款状态不允许还款");
        }

        MerchantLoanRepayment repayment = merchantLoanRepaymentMapper.selectByLoanIdAndRepaymentNo(loanId, repaymentNo);
        if (repayment == null) {
            throw new RuntimeException("还款计划不存在");
        }

        if ("paid".equals(repayment.getStatus())) {
            throw new RuntimeException("该期已还款");
        }

        BigDecimal totalDue = repayment.getRepaymentAmount().add(repayment.getOverdueFee());
        if (amount.compareTo(totalDue) < 0) {
            throw new RuntimeException("还款金额不足，需还款 " + totalDue);
        }

        repayment.setPaidAmount(amount);
        repayment.setPaidDate(LocalDate.now());
        repayment.setStatus("paid");
        merchantLoanRepaymentMapper.updateById(repayment);

        checkLoanCompletion(loanId);

        return repayment;
    }

    @Override
    @Transactional
    public MerchantLoanRepayment prepay(Integer loanId, BigDecimal amount) {
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        if (!"active".equals(loan.getStatus())) {
            throw new RuntimeException("贷款状态不允许还款");
        }

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.eq(MerchantLoanRepayment::getStatus, "pending");
        wrapper.orderByAsc(MerchantLoanRepayment::getRepaymentNo);
        List<MerchantLoanRepayment> pendingRepayments = merchantLoanRepaymentMapper.selectList(wrapper);

        if (pendingRepayments.isEmpty()) {
            throw new RuntimeException("没有待还款项");
        }

        BigDecimal remainingAmount = calculatePrepaymentAmount(loanId);
        if (amount.compareTo(remainingAmount) < 0) {
            throw new RuntimeException("提前还款金额不足，需还款 " + remainingAmount);
        }

        for (MerchantLoanRepayment repayment : pendingRepayments) {
            repayment.setPaidAmount(repayment.getRepaymentAmount().add(repayment.getOverdueFee()));
            repayment.setPaidDate(LocalDate.now());
            repayment.setStatus("paid");
            merchantLoanRepaymentMapper.updateById(repayment);
        }

        loan.setStatus("completed");
        merchantLoanMapper.updateById(loan);

        return pendingRepayments.get(0);
    }

    @Override
    @Transactional
    public MerchantLoan updateStatus(Integer id, String status) {
        MerchantLoan loan = merchantLoanMapper.selectById(id);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        loan.setStatus(status);
        merchantLoanMapper.updateById(loan);
        return loan;
    }

    @Override
    public Map<String, Object> getMerchantLoanStats(Integer merchantId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, null));
        stats.put("activeLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, "active"));
        stats.put("completedLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, "completed"));
        stats.put("overdueLoans", merchantLoanMapper.countByMerchantIdAndStatus(merchantId, "overdue"));

        BigDecimal totalLoanAmount = merchantLoanMapper.sumLoanAmountByMerchantId(merchantId);
        stats.put("totalLoanAmount", totalLoanAmount != null ? totalLoanAmount : BigDecimal.ZERO);

        BigDecimal remainingAmount = merchantLoanMapper.sumRemainingAmountByMerchantId(merchantId);
        stats.put("remainingAmount", remainingAmount != null ? remainingAmount : BigDecimal.ZERO);

        return stats;
    }

    @Override
    public List<MerchantLoan> getUpcomingDueLoans(Integer days) {
        return merchantLoanMapper.selectUpcomingDueLoans(days);
    }

    @Override
    public List<MerchantLoan> getOverdueLoans() {
        return merchantLoanMapper.selectOverdueLoans();
    }

    @Override
    public BigDecimal calculatePrepaymentAmount(Integer loanId) {
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            throw new RuntimeException("贷款不存在");
        }

        LambdaQueryWrapper<MerchantLoanRepayment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanRepayment::getLoanId, loanId);
        wrapper.eq(MerchantLoanRepayment::getStatus, "pending");
        List<MerchantLoanRepayment> pendingRepayments = merchantLoanRepaymentMapper.selectList(wrapper);

        BigDecimal totalRemaining = BigDecimal.ZERO;
        for (MerchantLoanRepayment repayment : pendingRepayments) {
            totalRemaining = totalRemaining.add(repayment.getRepaymentAmount()).add(repayment.getOverdueFee());
        }

        return totalRemaining;
    }

    @Override
    @Transactional
    public void checkAndUpdateOverdueStatus() {
        List<MerchantLoan> activeLoans = merchantLoanMapper.selectByStatus("active");
        LocalDate today = LocalDate.now();

        for (MerchantLoan loan : activeLoans) {
            List<MerchantLoanRepayment> repayments = getRepaymentPlan(loan.getId());
            boolean hasOverdue = false;

            for (MerchantLoanRepayment repayment : repayments) {
                if ("pending".equals(repayment.getStatus()) && repayment.getDueDate().isBefore(today)) {
                    int overdueDays = java.time.temporal.ChronoUnit.DAYS.between(repayment.getDueDate(), today);
                    repayment.setOverdueDays(overdueDays);

                    BigDecimal dailyRate = loan.getInterestRate().divide(BigDecimal.valueOf(365), 10, RoundingMode.HALF_UP);
                    BigDecimal overdueFee = repayment.getRepaymentAmount()
                            .multiply(dailyRate)
                            .multiply(BigDecimal.valueOf(overdueDays))
                            .multiply(BigDecimal.valueOf(1.5))
                            .setScale(2, RoundingMode.HALF_UP);
                    repayment.setOverdueFee(overdueFee);
                    repayment.setStatus("overdue");

                    merchantLoanRepaymentMapper.updateById(repayment);
                    hasOverdue = true;
                }
            }

            if (hasOverdue && !"overdue".equals(loan.getStatus())) {
                loan.setStatus("overdue");
                merchantLoanMapper.updateById(loan);
            }
        }
    }

    private void checkLoanCompletion(Integer loanId) {
        MerchantLoan loan = merchantLoanMapper.selectById(loanId);
        if (loan == null) {
            return;
        }

        long paidCount = merchantLoanRepaymentMapper.countByLoanIdAndStatus(loanId, "paid");
        if (paidCount == loan.getPeriod()) {
            loan.setStatus("completed");
            merchantLoanMapper.updateById(loan);
        }
    }

    private String generateLoanNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "ML" + dateStr + randomStr;
    }

    private BigDecimal calculateTotalRepayment(BigDecimal principal, BigDecimal annualRate, Integer period) {
        BigDecimal monthlyRate = annualRate.divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP);
        BigDecimal monthlyPayment = calculateMonthlyPayment(principal, annualRate, period);
        return monthlyPayment.multiply(BigDecimal.valueOf(period)).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateMonthlyPayment(BigDecimal principal, BigDecimal annualRate, Integer period) {
        BigDecimal monthlyRate = annualRate.divide(BigDecimal.valueOf(12), 10, RoundingMode.HALF_UP);

        if (monthlyRate.compareTo(BigDecimal.ZERO) == 0) {
            return principal.divide(BigDecimal.valueOf(period), 2, RoundingMode.HALF_UP);
        }

        BigDecimal one = BigDecimal.ONE;
        BigDecimal temp = one.add(monthlyRate).pow(period);
        BigDecimal numerator = principal.multiply(monthlyRate).multiply(temp);
        BigDecimal denominator = temp.subtract(one);

        return numerator.divide(denominator, 2, RoundingMode.HALF_UP);
    }
}
