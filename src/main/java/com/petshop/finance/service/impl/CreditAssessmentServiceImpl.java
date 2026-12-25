package com.petshop.finance.service.impl;

import com.petshop.finance.service.CreditAssessmentService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.CreditAssessment;
import com.petshop.finance.mapper.CreditAssessmentMapper;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.ReviewMapper;
import com.petshop.entity.Appointment;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.Review;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 信用评估服务实现类
 */
@Service
public class CreditAssessmentServiceImpl implements CreditAssessmentService {

    @Resource
    private CreditAssessmentMapper creditAssessmentMapper;

    @Resource
    private AppointmentMapper appointmentMapper;

    @Resource
    private ProductOrderMapper productOrderMapper;

    @Resource
    private ReviewMapper reviewMapper;

    private static final int MIN_CREDIT_SCORE = 300;
    private static final int MAX_CREDIT_SCORE = 900;
    private static final int BASE_CREDIT_SCORE = 600;
    private static final int VALIDITY_MONTHS = 6;

    @Override
    @Transactional
    public CreditAssessment assessUserCredit(Integer userId) {
        int creditScore = calculateCreditScore(userId, null);
        String creditLevel = determineCreditLevel(creditScore);
        String riskLevel = determineRiskLevel(creditScore);

        CreditAssessment assessment = new CreditAssessment();
        assessment.setUserId(userId);
        assessment.setCreditScore(creditScore);
        assessment.setCreditLevel(creditLevel);
        assessment.setRiskLevel(riskLevel);
        assessment.setAssessedAt(LocalDateTime.now());
        assessment.setValidUntil(LocalDate.now().plusMonths(VALIDITY_MONTHS));
        assessment.setAssessmentData(buildAssessmentData(userId, null));

        creditAssessmentMapper.insert(assessment);
        return assessment;
    }

    @Override
    @Transactional
    public CreditAssessment assessMerchantCredit(Integer merchantId) {
        int creditScore = calculateCreditScore(null, merchantId);
        String creditLevel = determineCreditLevel(creditScore);
        String riskLevel = determineRiskLevel(creditScore);

        CreditAssessment assessment = new CreditAssessment();
        assessment.setMerchantId(merchantId);
        assessment.setCreditScore(creditScore);
        assessment.setCreditLevel(creditLevel);
        assessment.setRiskLevel(riskLevel);
        assessment.setAssessedAt(LocalDateTime.now());
        assessment.setValidUntil(LocalDate.now().plusMonths(VALIDITY_MONTHS));
        assessment.setAssessmentData(buildAssessmentData(null, merchantId));

        creditAssessmentMapper.insert(assessment);
        return assessment;
    }

    @Override
    public CreditAssessment findById(Integer id) {
        return creditAssessmentMapper.selectById(id);
    }

    @Override
    public CreditAssessment findLatestByUserId(Integer userId) {
        return creditAssessmentMapper.selectLatestByUserId(userId);
    }

    @Override
    public CreditAssessment findLatestByMerchantId(Integer merchantId) {
        return creditAssessmentMapper.selectLatestByMerchantId(merchantId);
    }

    @Override
    public List<CreditAssessment> findAllByUserId(Integer userId) {
        return creditAssessmentMapper.selectAllByUserId(userId);
    }

    @Override
    public List<CreditAssessment> findAllByMerchantId(Integer merchantId) {
        return creditAssessmentMapper.selectAllByMerchantId(merchantId);
    }

    @Override
    public List<CreditAssessment> findByCreditLevel(String creditLevel) {
        return creditAssessmentMapper.selectByCreditLevel(creditLevel);
    }

    @Override
    public List<CreditAssessment> findByRiskLevel(String riskLevel) {
        return creditAssessmentMapper.selectByRiskLevel(riskLevel);
    }

    @Override
    public List<CreditAssessment> findByTimeRange(LocalDateTime startTime, LocalDateTime endTime) {
        return creditAssessmentMapper.selectByTimeRange(startTime, endTime);
    }

    @Override
    public List<CreditAssessment> findByScoreBelow(Integer score) {
        return creditAssessmentMapper.selectByScoreBelow(score);
    }

    @Override
    public List<CreditAssessment> findByScoreRange(Integer minScore, Integer maxScore) {
        return creditAssessmentMapper.selectByScoreRange(minScore, maxScore);
    }

    @Override
    public int calculateCreditScore(Integer userId, Integer merchantId) {
        int score = BASE_CREDIT_SCORE;

        if (userId != null) {
            score += calculateUserCreditFactors(userId);
        } else if (merchantId != null) {
            score += calculateMerchantCreditFactors(merchantId);
        }

        score = Math.max(MIN_CREDIT_SCORE, Math.min(MAX_CREDIT_SCORE, score));

        return score;
    }

    private int calculateUserCreditFactors(Integer userId) {
        int scoreAdjustment = 0;

        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getUserId, userId);
        long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
        scoreAdjustment += Math.min(50, (int) (totalAppointments * 2));

        LambdaQueryWrapper<Appointment> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(Appointment::getUserId, userId)
                       .eq(Appointment::getStatus, "completed");
        long completedAppointments = appointmentMapper.selectCount(completedWrapper);
        if (totalAppointments > 0) {
            double completionRate = (double) completedAppointments / totalAppointments;
            scoreAdjustment += (int) (completionRate * 50);
        }

        LambdaQueryWrapper<Appointment> cancelledWrapper = new LambdaQueryWrapper<>();
        cancelledWrapper.eq(Appointment::getUserId, userId)
                       .eq(Appointment::getStatus, "cancelled");
        long cancelledAppointments = appointmentMapper.selectCount(cancelledWrapper);
        scoreAdjustment -= Math.min(30, (int) (cancelledAppointments * 3));

        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getUserId, userId);
        long totalOrders = productOrderMapper.selectCount(orderWrapper);
        scoreAdjustment += Math.min(40, (int) (totalOrders * 2));

        LambdaQueryWrapper<Review> reviewWrapper = new LambdaQueryWrapper<>();
        reviewWrapper.eq(Review::getUserId, userId);
        long reviewCount = reviewMapper.selectCount(reviewWrapper);
        scoreAdjustment += Math.min(30, (int) (reviewCount * 3));

        return scoreAdjustment;
    }

    private int calculateMerchantCreditFactors(Integer merchantId) {
        int scoreAdjustment = 0;

        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId);
        long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
        scoreAdjustment += Math.min(50, (int) (totalAppointments * 1));

        LambdaQueryWrapper<Appointment> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(Appointment::getMerchantId, merchantId)
                       .eq(Appointment::getStatus, "completed");
        long completedAppointments = appointmentMapper.selectCount(completedWrapper);
        if (totalAppointments > 0) {
            double completionRate = (double) completedAppointments / totalAppointments;
            scoreAdjustment += (int) (completionRate * 60);
        }

        LambdaQueryWrapper<Review> reviewWrapper = new LambdaQueryWrapper<>();
        reviewWrapper.eq(Review::getMerchantId, merchantId);
        List<Review> reviews = reviewMapper.selectList(reviewWrapper);
        if (!reviews.isEmpty()) {
            double avgRating = reviews.stream()
                    .mapToInt(Review::getRating)
                    .average()
                    .orElse(0.0);
            scoreAdjustment += (int) ((avgRating - 3) * 20);
        }

        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        long totalOrders = productOrderMapper.selectCount(orderWrapper);
        scoreAdjustment += Math.min(40, (int) (totalOrders * 1));

        return scoreAdjustment;
    }

    @Override
    public String determineCreditLevel(int creditScore) {
        if (creditScore >= 850) {
            return "AAA";
        } else if (creditScore >= 800) {
            return "AA";
        } else if (creditScore >= 750) {
            return "A";
        } else if (creditScore >= 700) {
            return "BBB";
        } else if (creditScore >= 650) {
            return "BB";
        } else if (creditScore >= 600) {
            return "B";
        } else if (creditScore >= 550) {
            return "CCC";
        } else if (creditScore >= 500) {
            return "CC";
        } else if (creditScore >= 450) {
            return "C";
        } else {
            return "D";
        }
    }

    @Override
    public String determineRiskLevel(int creditScore) {
        if (creditScore >= 700) {
            return "low";
        } else if (creditScore >= 600) {
            return "medium";
        } else if (creditScore >= 500) {
            return "high";
        } else {
            return "very_high";
        }
    }

    @Override
    public Map<String, Object> getCreditStatistics() {
        Map<String, Object> statistics = new HashMap<>();

        String[] creditLevels = {"AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C", "D"};
        Map<String, Integer> levelCounts = new HashMap<>();
        for (String level : creditLevels) {
            levelCounts.put(level, creditAssessmentMapper.countByCreditLevel(level));
        }
        statistics.put("levelCounts", levelCounts);

        String[] riskLevels = {"low", "medium", "high", "very_high"};
        Map<String, Integer> riskCounts = new HashMap<>();
        for (String risk : riskLevels) {
            riskCounts.put(risk, creditAssessmentMapper.countByRiskLevel(risk));
        }
        statistics.put("riskCounts", riskCounts);

        List<CreditAssessment> allAssessments = creditAssessmentMapper.selectList(null);
        if (!allAssessments.isEmpty()) {
            double avgScore = allAssessments.stream()
                    .mapToInt(CreditAssessment::getCreditScore)
                    .average()
                    .orElse(0.0);
            statistics.put("averageScore", BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP));
            statistics.put("totalAssessments", allAssessments.size());
        } else {
            statistics.put("averageScore", BigDecimal.ZERO);
            statistics.put("totalAssessments", 0);
        }

        return statistics;
    }

    @Override
    public int countByCreditLevel(String creditLevel) {
        return creditAssessmentMapper.countByCreditLevel(creditLevel);
    }

    @Override
    public int countByRiskLevel(String riskLevel) {
        return creditAssessmentMapper.countByRiskLevel(riskLevel);
    }

    @Override
    public void delete(Integer id) {
        creditAssessmentMapper.deleteById(id);
    }

    @Override
    public boolean isAssessmentValid(CreditAssessment assessment) {
        if (assessment == null || assessment.getValidUntil() == null) {
            return false;
        }
        return LocalDate.now().isBefore(assessment.getValidUntil()) ||
               LocalDate.now().isEqual(assessment.getValidUntil());
    }

    private String buildAssessmentData(Integer userId, Integer merchantId) {
        StringBuilder data = new StringBuilder();
        data.append("{\"assessmentTime\":\"").append(LocalDateTime.now()).append("\"");

        if (userId != null) {
            LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
            appointmentWrapper.eq(Appointment::getUserId, userId);
            long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
            data.append(",\"totalAppointments\":").append(totalAppointments);

            LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
            orderWrapper.eq(ProductOrder::getUserId, userId);
            long totalOrders = productOrderMapper.selectCount(orderWrapper);
            data.append(",\"totalOrders\":").append(totalOrders);
        }

        if (merchantId != null) {
            LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
            appointmentWrapper.eq(Appointment::getMerchantId, merchantId);
            long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
            data.append(",\"totalAppointments\":").append(totalAppointments);

            LambdaQueryWrapper<Review> reviewWrapper = new LambdaQueryWrapper<>();
            reviewWrapper.eq(Review::getMerchantId, merchantId);
            long reviewCount = reviewMapper.selectCount(reviewWrapper);
            data.append(",\"totalReviews\":").append(reviewCount);
        }

        data.append("}");
        return data.toString();
    }
}
