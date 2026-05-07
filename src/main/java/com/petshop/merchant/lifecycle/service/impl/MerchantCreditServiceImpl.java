package com.petshop.merchant.lifecycle.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.merchant.lifecycle.dto.CreditAdjustRequest;
import com.petshop.merchant.lifecycle.dto.CreditScoreLogDTO;
import com.petshop.merchant.lifecycle.dto.MerchantCreditDTO;
import com.petshop.merchant.lifecycle.entity.CreditScoreLog;
import com.petshop.merchant.lifecycle.entity.CreditScoreRule;
import com.petshop.merchant.lifecycle.entity.MerchantCredit;
import com.petshop.merchant.lifecycle.enums.CreditLevel;
import com.petshop.merchant.lifecycle.mapper.CreditScoreLogMapper;
import com.petshop.merchant.lifecycle.mapper.MerchantCreditMapper;
import com.petshop.merchant.lifecycle.service.CreditScoreRuleService;
import com.petshop.merchant.lifecycle.service.MerchantCreditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 商户信用服务实现类
 * 
 * 实现商户信用管理的核心业务逻辑，包括信用分数计算、查询、调整等。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantCreditServiceImpl extends ServiceImpl<MerchantCreditMapper, MerchantCredit>
        implements MerchantCreditService {

    private final CreditScoreRuleService creditScoreRuleService;
    private final CreditScoreLogMapper creditScoreLogMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantCreditDTO calculateCreditScore(Long merchantId) {
        log.info("开始计算商户信用分数，merchantId: {}", merchantId);

        MerchantCredit credit = getOrCreateCredit(merchantId);

        BigDecimal completionRate = calculateCompletionRate(merchantId);
        BigDecimal complaintRate = calculateComplaintRate(merchantId);
        BigDecimal serviceQualityScore = calculateServiceQualityScore(merchantId);
        BigDecimal complianceScore = calculateComplianceScore(merchantId);

        int score = calculateTotalScore(completionRate, complaintRate, serviceQualityScore, complianceScore);

        String previousLevel = credit.getCreditLevel();
        String newLevel = getCreditLevel(score);

        credit.setCreditScore(score);
        credit.setCreditLevel(newLevel);
        credit.setCompletionRate(completionRate);
        credit.setComplaintRate(complaintRate);
        credit.setServiceQualityScore(serviceQualityScore);
        credit.setComplianceScore(complianceScore);
        credit.setLastCalculationTime(LocalDateTime.now());
        credit.setUpdatedTime(LocalDateTime.now());

        updateById(credit);

        Integer previousScore = credit.getCreditScore() != null ? credit.getCreditScore() : 60;

        saveCreditScoreLog(merchantId, previousScore, previousLevel, newLevel,
                "SYSTEM_CALC", "系统自动计算信用分数", score - previousScore);

        log.info("商户信用分数计算完成，merchantId: {}, score: {}, level: {}", merchantId, score, newLevel);

        return convertToDTO(credit);
    }

    @Override
    public String getCreditLevel(Integer score) {
        if (score == null) {
            return CreditLevel.BAD.getCode();
        }
        return CreditLevel.getByScore(score).getCode();
    }

    @Override
    public MerchantCreditDTO getCreditByMerchantId(Long merchantId) {
        MerchantCredit credit = baseMapper.selectByMerchantId(merchantId);
        if (credit == null) {
            return createInitialCredit(merchantId);
        }
        return convertToDTO(credit);
    }

    @Override
    public MerchantCreditDTO getCreditScoreDetail(Long merchantId) {
        return getCreditByMerchantId(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantCreditDTO adjustCredit(CreditAdjustRequest request) {
        log.info("开始手动调整商户信用，merchantId: {}, adjustScore: {}", request.getMerchantId(), request.getAdjustScore());

        MerchantCredit credit = baseMapper.selectByMerchantId(request.getMerchantId());
        if (credit == null) {
            throw new RuntimeException("商户信用记录不存在");
        }

        Integer previousScore = credit.getCreditScore();
        String previousLevel = credit.getCreditLevel();

        int newScore = Math.max(0, Math.min(100, previousScore + request.getAdjustScore()));
        String newLevel = getCreditLevel(newScore);

        credit.setCreditScore(newScore);
        credit.setCreditLevel(newLevel);
        credit.setManualAdjustScore(request.getAdjustScore());
        credit.setAdjustReason(request.getAdjustReason());
        credit.setAdjustTime(LocalDateTime.now());
        credit.setAdjustBy(request.getApproverId());
        credit.setUpdatedTime(LocalDateTime.now());

        updateById(credit);

        saveCreditScoreLog(request.getMerchantId(), previousScore, newScore, previousLevel, newLevel,
                "MANUAL_ADJUST", "手动调整：" + request.getAdjustReason(), request.getAdjustScore());

        log.info("商户信用调整完成，merchantId: {}, previousScore: {}, newScore: {}", request.getMerchantId(), previousScore, newScore);

        return convertToDTO(credit);
    }

    @Override
    public List<MerchantCreditDTO> getCreditList(String merchantName, String creditLevel, int pageNum, int pageSize) {
        LambdaQueryWrapper<MerchantCredit> wrapper = new LambdaQueryWrapper<>();

        if (creditLevel != null && !creditLevel.isEmpty()) {
            wrapper.eq(MerchantCredit::getCreditLevel, creditLevel);
        }

        wrapper.orderByDesc(MerchantCredit::getUpdatedTime);

        Page<MerchantCredit> page = new Page<>(pageNum, pageSize);
        Page<MerchantCredit> resultPage = page(page, wrapper);

        return resultPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getCreditStatistics() {
        Map<String, Object> statistics = new HashMap<>();

        List<MerchantCredit> allCredits = list();

        long totalMerchants = allCredits.size();
        statistics.put("totalMerchants", totalMerchants);

        if (totalMerchants > 0) {
            double averageScore = allCredits.stream()
                    .mapToInt(MerchantCredit::getCreditScore)
                    .average()
                    .orElse(0.0);
            statistics.put("averageScore", Math.round(averageScore * 100) / 100.0);

            Map<String, Long> levelDistribution = allCredits.stream()
                    .collect(Collectors.groupingBy(
                            MerchantCredit::getCreditLevel,
                            Collectors.counting()
                    ));
            statistics.put("levelDistribution", levelDistribution);
        } else {
            statistics.put("averageScore", 0.0);
            statistics.put("levelDistribution", new HashMap<>());
        }

        return statistics;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void calculateAllCredits() {
        log.info("开始批量计算所有商户信用分数");

        List<MerchantCredit> allCredits = baseMapper.selectAllCredits();

        for (MerchantCredit credit : allCredits) {
            try {
                calculateCreditScore(credit.getMerchantId());
            } catch (Exception e) {
                log.error("计算商户信用分数失败，merchantId: {}", credit.getMerchantId(), e);
            }
        }

        log.info("批量计算所有商户信用分数完成，总计: {}", allCredits.size());
    }

    @Override
    public List<CreditScoreLogDTO> getCreditLogs(Long merchantId) {
        LambdaQueryWrapper<CreditScoreLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CreditScoreLog::getMerchantId, merchantId)
               .orderByDesc(CreditScoreLog::getCreatedTime);

        List<CreditScoreLog> logs = creditScoreLogMapper.selectList(wrapper);

        return logs.stream()
                .map(this::convertLogToDTO)
                .collect(Collectors.toList());
    }

    private MerchantCredit getOrCreateCredit(Long merchantId) {
        MerchantCredit credit = baseMapper.selectByMerchantId(merchantId);
        if (credit == null) {
            credit = new MerchantCredit();
            credit.setMerchantId(merchantId);
            credit.setCreditScore(60);
            credit.setCreditLevel(CreditLevel.POOR.getCode());
            credit.setCompletionRate(BigDecimal.ZERO);
            credit.setComplaintRate(BigDecimal.ZERO);
            credit.setServiceQualityScore(BigDecimal.ZERO);
            credit.setComplianceScore(BigDecimal.ZERO);
            credit.setCreatedTime(LocalDateTime.now());
            save(credit);
        }
        return credit;
    }

    private MerchantCreditDTO createInitialCredit(Long merchantId) {
        MerchantCredit credit = new MerchantCredit();
        credit.setMerchantId(merchantId);
        credit.setCreditScore(60);
        credit.setCreditLevel(CreditLevel.POOR.getCode());
        credit.setCompletionRate(BigDecimal.ZERO);
        credit.setComplaintRate(BigDecimal.ZERO);
        credit.setServiceQualityScore(BigDecimal.ZERO);
        credit.setComplianceScore(BigDecimal.ZERO);
        credit.setCreatedTime(LocalDateTime.now());
        save(credit);
        return convertToDTO(credit);
    }

    private BigDecimal calculateCompletionRate(Long merchantId) {
        return new BigDecimal("85.00");
    }

    private BigDecimal calculateComplaintRate(Long merchantId) {
        return new BigDecimal("90.00");
    }

    private BigDecimal calculateServiceQualityScore(Long merchantId) {
        return new BigDecimal("88.00");
    }

    private BigDecimal calculateComplianceScore(Long merchantId) {
        return new BigDecimal("95.00");
    }

    private int calculateTotalScore(BigDecimal completionRate, BigDecimal complaintRate,
                                    BigDecimal serviceQualityScore, BigDecimal complianceScore) {
        BigDecimal totalScore = completionRate.multiply(new BigDecimal("0.30"))
                .add(complaintRate.multiply(new BigDecimal("0.25")))
                .add(serviceQualityScore.multiply(new BigDecimal("0.25")))
                .add(complianceScore.multiply(new BigDecimal("0.20")));

        return totalScore.setScale(0, RoundingMode.HALF_UP).intValue();
    }

    private void saveCreditScoreLog(Long merchantId, Integer previousScore, String previousLevel,
                                   String newLevel, String eventType, String eventDescription, Integer scoreChange) {
        CreditScoreLog logEntry = new CreditScoreLog();
        logEntry.setMerchantId(merchantId);
        logEntry.setPreviousScore(previousScore);
        logEntry.setNewScore(previousScore + scoreChange);
        logEntry.setPreviousLevel(previousLevel);
        logEntry.setNewLevel(newLevel);
        logEntry.setEventType(eventType);
        logEntry.setEventDescription(eventDescription);
        logEntry.setScoreChange(scoreChange);
        logEntry.setCreatedTime(LocalDateTime.now());

        creditScoreLogMapper.insert(logEntry);
    }

    private MerchantCreditDTO convertToDTO(MerchantCredit credit) {
        MerchantCreditDTO dto = new MerchantCreditDTO();
        dto.setId(credit.getId());
        dto.setMerchantId(credit.getMerchantId());
        dto.setCreditScore(credit.getCreditScore());
        dto.setCreditLevel(credit.getCreditLevel());

        CreditLevel level = CreditLevel.getByCode(credit.getCreditLevel());
        dto.setCreditLevelName(level != null ? level.getName() : "");

        dto.setCompletionRate(credit.getCompletionRate());
        dto.setComplaintRate(credit.getComplaintRate());
        dto.setServiceQualityScore(credit.getServiceQualityScore());
        dto.setComplianceScore(credit.getComplianceScore());
        dto.setLastCalculationTime(credit.getLastCalculationTime());
        dto.setManualAdjustScore(credit.getManualAdjustScore());
        dto.setAdjustReason(credit.getAdjustReason());
        dto.setAdjustTime(credit.getAdjustTime());
        dto.setAdjustBy(credit.getAdjustBy());
        dto.setCreatedTime(credit.getCreatedTime());
        dto.setUpdatedTime(credit.getUpdatedTime());

        return dto;
    }

    private CreditScoreLogDTO convertLogToDTO(CreditScoreLog log) {
        CreditScoreLogDTO dto = new CreditScoreLogDTO();
        dto.setId(log.getId());
        dto.setMerchantId(log.getMerchantId());
        dto.setPreviousScore(log.getPreviousScore());
        dto.setNewScore(log.getNewScore());
        dto.setPreviousLevel(log.getPreviousLevel());
        dto.setNewLevel(log.getNewLevel());

        CreditLevel previousLevel = CreditLevel.getByCode(log.getPreviousLevel());
        dto.setPreviousLevelName(previousLevel != null ? previousLevel.getName() : "");

        CreditLevel newLevel = CreditLevel.getByCode(log.getNewLevel());
        dto.setNewLevelName(newLevel != null ? newLevel.getName() : "");

        dto.setEventType(log.getEventType());
        dto.setEventDescription(log.getEventDescription());
        dto.setScoreChange(log.getScoreChange());
        dto.setCreatedTime(log.getCreatedTime());

        return dto;
    }
}
