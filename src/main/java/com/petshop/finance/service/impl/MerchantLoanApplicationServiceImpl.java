package com.petshop.finance.service.impl;

import com.petshop.finance.service.MerchantLoanApplicationService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.MerchantLoanApplication;
import com.petshop.finance.entity.MerchantLoanProduct;
import com.petshop.finance.mapper.MerchantLoanApplicationMapper;
import com.petshop.finance.mapper.MerchantLoanProductMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 商户贷款申请服务实现类
 * 实现贷款申请的业务逻辑操作
 */
@Service
public class MerchantLoanApplicationServiceImpl implements MerchantLoanApplicationService {

    @Resource
    private MerchantLoanApplicationMapper merchantLoanApplicationMapper;

    @Resource
    private MerchantLoanProductMapper merchantLoanProductMapper;

    @Override
    public MerchantLoanApplication findById(Integer id) {
        return merchantLoanApplicationMapper.selectById(id);
    }

    @Override
    public MerchantLoanApplication findByApplicationNo(String applicationNo) {
        return merchantLoanApplicationMapper.selectByApplicationNo(applicationNo);
    }

    @Override
    public List<MerchantLoanApplication> findByMerchantId(Integer merchantId) {
        return merchantLoanApplicationMapper.selectByMerchantId(merchantId);
    }

    @Override
    public List<MerchantLoanApplication> findByStatus(String status) {
        return merchantLoanApplicationMapper.selectByStatus(status);
    }

    @Override
    public Page<MerchantLoanApplication> findByMerchantId(Integer merchantId, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MerchantLoanApplication> mpPage = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantLoanApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanApplication::getMerchantId, merchantId);
        wrapper.orderByDesc(MerchantLoanApplication::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MerchantLoanApplication> result = merchantLoanApplicationMapper.selectPage(mpPage, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public Page<MerchantLoanApplication> searchApplications(
            Integer merchantId,
            String status,
            String applicationNo,
            Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MerchantLoanApplication> mpPage = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantLoanApplication> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(MerchantLoanApplication::getMerchantId, merchantId);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(MerchantLoanApplication::getStatus, status);
        }
        if (applicationNo != null && !applicationNo.trim().isEmpty()) {
            wrapper.like(MerchantLoanApplication::getApplicationNo, applicationNo);
        }

        wrapper.orderByDesc(MerchantLoanApplication::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MerchantLoanApplication> result = merchantLoanApplicationMapper.selectPage(mpPage, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @Transactional
    public MerchantLoanApplication submit(MerchantLoanApplication application) {
        if (hasPendingApplication(application.getMerchantId())) {
            throw new RuntimeException("您已有正在审核中的贷款申请，请等待审核完成后再提交新申请");
        }

        MerchantLoanProduct product = merchantLoanProductMapper.selectById(application.getProductId());
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }

        if (application.getApplyAmount().compareTo(product.getMinAmount()) < 0) {
            throw new RuntimeException("申请金额不能低于最低额度 " + product.getMinAmount());
        }
        if (application.getApplyAmount().compareTo(product.getMaxAmount()) > 0) {
            throw new RuntimeException("申请金额不能超过最高额度 " + product.getMaxAmount());
        }
        if (application.getApplyPeriod() < product.getMinPeriod()) {
            throw new RuntimeException("申请期限不能低于 " + product.getMinPeriod() + " 个月");
        }
        if (application.getApplyPeriod() > product.getMaxPeriod()) {
            throw new RuntimeException("申请期限不能超过 " + product.getMaxPeriod() + " 个月");
        }

        application.setApplicationNo(generateApplicationNo());
        application.setStatus("pending");
        application.setSubmittedAt(LocalDateTime.now());
        merchantLoanApplicationMapper.insert(application);
        return application;
    }

    @Override
    @Transactional
    public MerchantLoanApplication evaluateCredit(Integer applicationId) {
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        BigDecimal monthlyRevenue = application.getMonthlyAvgRevenue();
        if (monthlyRevenue == null || monthlyRevenue.compareTo(BigDecimal.ZERO) <= 0) {
            monthlyRevenue = BigDecimal.valueOf(10000);
        }

        BigDecimal baseAmount = monthlyRevenue.multiply(BigDecimal.valueOf(6));

        Integer creditScore = application.getCreditScore();
        if (creditScore == null) {
            creditScore = 650;
        }

        BigDecimal creditMultiplier = calculateCreditMultiplier(creditScore);
        BigDecimal evaluatedAmount = baseAmount.multiply(creditMultiplier);

        MerchantLoanProduct product = merchantLoanProductMapper.selectById(application.getProductId());
        if (product != null) {
            if (evaluatedAmount.compareTo(product.getMaxAmount()) > 0) {
                evaluatedAmount = product.getMaxAmount();
            }
            if (evaluatedAmount.compareTo(product.getMinAmount()) < 0) {
                evaluatedAmount = product.getMinAmount();
            }
        }

        if (evaluatedAmount.compareTo(application.getApplyAmount()) > 0) {
            evaluatedAmount = application.getApplyAmount();
        }

        application.setApprovedAmount(evaluatedAmount.setScale(2, RoundingMode.HALF_UP));
        application.setApprovedPeriod(application.getApplyPeriod());
        merchantLoanApplicationMapper.updateById(application);
        return application;
    }

    @Override
    @Transactional
    public MerchantLoanApplication calculateInterestRate(Integer applicationId) {
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(applicationId);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        MerchantLoanProduct product = merchantLoanProductMapper.selectById(application.getProductId());
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }

        BigDecimal baseRate = product.getMinInterestRate();
        Integer creditScore = application.getCreditScore();
        if (creditScore == null) {
            creditScore = 650;
        }

        BigDecimal rateAdjustment = calculateRateAdjustment(creditScore);
        BigDecimal finalRate = baseRate.add(rateAdjustment);

        if (finalRate.compareTo(product.getMaxInterestRate()) > 0) {
            finalRate = product.getMaxInterestRate();
        }
        if (finalRate.compareTo(product.getMinInterestRate()) < 0) {
            finalRate = product.getMinInterestRate();
        }

        application.setInterestRate(finalRate.setScale(4, RoundingMode.HALF_UP));
        merchantLoanApplicationMapper.updateById(application);
        return application;
    }

    @Override
    @Transactional
    public MerchantLoanApplication approve(
            Integer id,
            Integer reviewerId,
            BigDecimal approvedAmount,
            Integer approvedPeriod,
            BigDecimal interestRate,
            String reviewComment) {
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(id);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())) {
            throw new RuntimeException("当前申请状态不允许审核");
        }

        application.setApprovedAmount(approvedAmount);
        application.setApprovedPeriod(approvedPeriod);
        application.setInterestRate(interestRate);
        application.setStatus("approved");
        application.setReviewerId(reviewerId);
        application.setReviewComment(reviewComment);
        application.setReviewedAt(LocalDateTime.now());
        merchantLoanApplicationMapper.updateById(application);
        return application;
    }

    @Override
    @Transactional
    public MerchantLoanApplication reject(Integer id, Integer reviewerId, String reviewComment) {
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(id);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"pending".equals(application.getStatus()) && !"reviewing".equals(application.getStatus())) {
            throw new RuntimeException("当前申请状态不允许审核");
        }

        application.setStatus("rejected");
        application.setReviewerId(reviewerId);
        application.setReviewComment(reviewComment);
        application.setReviewedAt(LocalDateTime.now());
        merchantLoanApplicationMapper.updateById(application);
        return application;
    }

    @Override
    @Transactional
    public MerchantLoanApplication cancel(Integer id) {
        MerchantLoanApplication application = merchantLoanApplicationMapper.selectById(id);
        if (application == null) {
            throw new RuntimeException("贷款申请不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new RuntimeException("只有待审核状态的申请可以取消");
        }

        application.setStatus("cancelled");
        merchantLoanApplicationMapper.updateById(application);
        return application;
    }

    @Override
    public boolean hasPendingApplication(Integer merchantId) {
        return merchantLoanApplicationMapper.hasPendingApplication(merchantId);
    }

    @Override
    public List<MerchantLoanApplication> getPendingApplications() {
        return merchantLoanApplicationMapper.selectByStatus("pending");
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<MerchantLoanApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanApplication::getStatus, status);
        return merchantLoanApplicationMapper.selectCount(wrapper);
    }

    @Override
    public Map<String, Object> getMerchantApplicationStats(Integer merchantId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, null));
        stats.put("pending", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "pending"));
        stats.put("approved", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "approved"));
        stats.put("rejected", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "rejected"));
        stats.put("disbursed", merchantLoanApplicationMapper.countByMerchantIdAndStatus(merchantId, "disbursed"));
        return stats;
    }

    private String generateApplicationNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "LA" + dateStr + randomStr;
    }

    private BigDecimal calculateCreditMultiplier(Integer creditScore) {
        if (creditScore >= 800) {
            return BigDecimal.valueOf(1.5);
        } else if (creditScore >= 750) {
            return BigDecimal.valueOf(1.3);
        } else if (creditScore >= 700) {
            return BigDecimal.valueOf(1.1);
        } else if (creditScore >= 650) {
            return BigDecimal.valueOf(1.0);
        } else if (creditScore >= 600) {
            return BigDecimal.valueOf(0.8);
        } else {
            return BigDecimal.valueOf(0.5);
        }
    }

    private BigDecimal calculateRateAdjustment(Integer creditScore) {
        if (creditScore >= 800) {
            return BigDecimal.valueOf(-0.02);
        } else if (creditScore >= 750) {
            return BigDecimal.valueOf(-0.01);
        } else if (creditScore >= 700) {
            return BigDecimal.ZERO;
        } else if (creditScore >= 650) {
            return BigDecimal.valueOf(0.005);
        } else if (creditScore >= 600) {
            return BigDecimal.valueOf(0.01);
        } else {
            return BigDecimal.valueOf(0.02);
        }
    }
}
