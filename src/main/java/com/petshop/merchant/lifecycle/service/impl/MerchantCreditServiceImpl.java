package com.petshop.merchant.lifecycle.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.Merchant;
import com.petshop.mapper.MerchantMapper;
import com.petshop.merchant.lifecycle.config.MerchantLifecycleConfig;
import com.petshop.merchant.lifecycle.dto.CreditAdjustRequest;
import com.petshop.merchant.lifecycle.dto.CreditScoreLogDTO;
import com.petshop.merchant.lifecycle.dto.MerchantCreditDTO;
import com.petshop.merchant.lifecycle.entity.CreditScoreLog;
import com.petshop.merchant.lifecycle.entity.MerchantCredit;
import com.petshop.merchant.lifecycle.enums.CreditLevel;
import com.petshop.merchant.lifecycle.mapper.CreditScoreLogMapper;
import com.petshop.merchant.lifecycle.mapper.MerchantCreditMapper;
import com.petshop.merchant.lifecycle.service.MerchantCreditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * 商户信用服务实现类
 * <p>
 * 基于 merchant_credit、credit_score_log 表实现信用查询、手动调整、调整日志与统计。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantCreditServiceImpl extends ServiceImpl<MerchantCreditMapper, MerchantCredit>
        implements MerchantCreditService {

    private static final int MIN_ADJUST_SCORE = -20;
    private static final int MAX_ADJUST_SCORE = 20;

    private final CreditScoreLogMapper creditScoreLogMapper;
    private final MerchantMapper merchantMapper;
    private final MerchantLifecycleConfig lifecycleConfig;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantCreditDTO calculateCreditScore(Long merchantId) {
        MerchantCredit credit = baseMapper.selectByMerchantId(merchantId);
        int previousScore = credit != null && credit.getCreditScore() != null
                ? credit.getCreditScore()
                : lifecycleConfig.getCredit().getInitialScore();
        String previousLevel = credit != null ? credit.getCreditLevel() : null;

        if (credit == null) {
            credit = new MerchantCredit();
            credit.setMerchantId(merchantId);
            credit.setManualAdjustScore(0);
            credit.setCreditAmount(BigDecimal.ZERO);
            credit.setUsedAmount(BigDecimal.ZERO);
            credit.setAvailableAmount(BigDecimal.ZERO);
            credit.setStatus("ACTIVE");
            credit.setCreatedTime(LocalDateTime.now());
        }

        BigDecimal completion = defaultScore(credit.getCompletionRate(), previousScore);
        BigDecimal complaint = defaultScore(credit.getComplaintRate(), previousScore);
        BigDecimal serviceQuality = defaultScore(credit.getServiceQualityScore(), previousScore);
        BigDecimal compliance = defaultScore(credit.getComplianceScore(), previousScore);

        BigDecimal total = completion.multiply(new BigDecimal("0.30"))
                .add(complaint.multiply(new BigDecimal("0.25")))
                .add(serviceQuality.multiply(new BigDecimal("0.25")))
                .add(compliance.multiply(new BigDecimal("0.20")));
        int newScore = clampScore(total.setScale(0, RoundingMode.HALF_UP).intValue());
        String newLevel = getCreditLevel(newScore);

        credit.setCreditScore(newScore);
        credit.setCreditLevel(newLevel);
        credit.setLastCalculationTime(LocalDateTime.now());
        credit.setUpdatedTime(LocalDateTime.now());
        if (credit.getId() == null) {
            save(credit);
        } else {
            updateById(credit);
        }

        if (!Objects.equals(previousScore, newScore) || !Objects.equals(previousLevel, newLevel)) {
            saveLog(merchantId, previousScore, newScore, previousLevel, newLevel,
                    "SYSTEM_CALCULATION", "系统自动计算信用分", newScore - previousScore, credit.getUpdatedTime());
        }
        return toDTO(credit);
    }

    @Override
    public String getCreditLevel(Integer score) {
        return CreditLevel.getByScore(score == null ? 0 : score).getCode();
    }

    @Override
    public MerchantCreditDTO getCreditByMerchantId(Long merchantId) {
        MerchantCredit credit = baseMapper.selectByMerchantId(merchantId);
        return credit == null ? null : toDTO(credit);
    }

    @Override
    public MerchantCreditDTO getCreditScoreDetail(Long merchantId) {
        return getCreditByMerchantId(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantCreditDTO adjustCredit(CreditAdjustRequest request) {
        if (request.getMerchantId() == null) {
            throw new IllegalArgumentException("商户 ID 不能为空");
        }
        if (request.getAdjustScore() == null || request.getAdjustScore() == 0) {
            throw new IllegalArgumentException("调整分数不能为 0");
        }
        if (request.getAdjustScore() < MIN_ADJUST_SCORE || request.getAdjustScore() > MAX_ADJUST_SCORE) {
            throw new IllegalArgumentException("调整分数范围为 -20 到 +20");
        }
        if (request.getAdjustReason() == null || request.getAdjustReason().trim().isEmpty()) {
            throw new IllegalArgumentException("调整原因不能为空");
        }

        Long merchantId = request.getMerchantId();
        MerchantCredit credit = baseMapper.selectByMerchantId(merchantId);
        LocalDateTime now = LocalDateTime.now();
        if (credit == null) {
            credit = new MerchantCredit();
            credit.setMerchantId(merchantId);
            credit.setCreditScore(lifecycleConfig.getCredit().getInitialScore());
            credit.setCreditLevel(getCreditLevel(credit.getCreditScore()));
            credit.setManualAdjustScore(0);
            credit.setCreditAmount(BigDecimal.ZERO);
            credit.setUsedAmount(BigDecimal.ZERO);
            credit.setAvailableAmount(BigDecimal.ZERO);
            credit.setStatus("ACTIVE");
            credit.setCreatedTime(now);
        }

        int previousScore = credit.getCreditScore() == null
                ? lifecycleConfig.getCredit().getInitialScore()
                : credit.getCreditScore();
        String previousLevel = credit.getCreditLevel() != null
                ? credit.getCreditLevel()
                : getCreditLevel(previousScore);

        int newScore = clampScore(previousScore + request.getAdjustScore());
        String newLevel = getCreditLevel(newScore);
        int actualChange = newScore - previousScore;

        int manualAdjust = (credit.getManualAdjustScore() == null ? 0 : credit.getManualAdjustScore())
                + request.getAdjustScore();
        credit.setCreditScore(newScore);
        credit.setCreditLevel(newLevel);
        credit.setManualAdjustScore(manualAdjust);
        credit.setAdjustReason(request.getAdjustReason().trim());
        credit.setAdjustTime(now);
        credit.setAdjustBy(request.getApproverId());
        credit.setUpdatedTime(now);

        if (credit.getId() == null) {
            save(credit);
        } else {
            updateById(credit);
        }

        String description = request.getAdjustReason().trim();
        if (request.getApprovalRemark() != null && !request.getApprovalRemark().trim().isEmpty()) {
            description = description + "（审批备注：" + request.getApprovalRemark().trim() + "）";
        }
        saveLog(merchantId, previousScore, newScore, previousLevel, newLevel,
                "MANUAL_ADJUST", description, actualChange, now);

        log.info("商户信用手动调整完成，merchantId: {}, {} -> {}, 调整值: {}",
                merchantId, previousScore, newScore, request.getAdjustScore());
        return toDTO(credit);
    }

    @Override
    public Map<String, Object> getCreditList(String merchantName, String creditLevel,
                                             int pageNum, int pageSize) {
        LambdaQueryWrapper<MerchantCredit> wrapper = new LambdaQueryWrapper<>();
        if (creditLevel != null && !creditLevel.trim().isEmpty()) {
            wrapper.eq(MerchantCredit::getCreditLevel, creditLevel.trim());
        }
        if (merchantName != null && !merchantName.trim().isEmpty()) {
            LambdaQueryWrapper<Merchant> merchantWrapper = new LambdaQueryWrapper<>();
            merchantWrapper.like(Merchant::getName, merchantName.trim());
            List<Long> merchantIds = merchantMapper.selectList(merchantWrapper).stream()
                    .map(Merchant::getId)
                    .filter(Objects::nonNull)
                    .map(Integer::longValue)
                    .collect(Collectors.toList());
            if (merchantIds.isEmpty()) {
                Map<String, Object> empty = new HashMap<>();
                empty.put("records", List.of());
                empty.put("total", 0L);
                empty.put("pageNum", pageNum);
                empty.put("pageSize", pageSize);
                return empty;
            }
            wrapper.in(MerchantCredit::getMerchantId, merchantIds);
        }
        wrapper.orderByDesc(MerchantCredit::getCreditScore).orderByAsc(MerchantCredit::getId);

        Page<MerchantCredit> page = new Page<>(Math.max(pageNum, 1), Math.max(pageSize, 1));
        Page<MerchantCredit> resultPage = baseMapper.selectPage(page, wrapper);
        List<MerchantCreditDTO> records = resultPage.getRecords().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", resultPage.getTotal());
        result.put("pageNum", resultPage.getCurrent());
        result.put("pageSize", resultPage.getSize());
        return result;
    }

    @Override
    public Map<String, Object> getCreditLogList(Long merchantId, String eventType,
                                                int pageNum, int pageSize) {
        LambdaQueryWrapper<CreditScoreLog> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(CreditScoreLog::getMerchantId, merchantId);
        }
        if (eventType != null && !eventType.trim().isEmpty()) {
            wrapper.eq(CreditScoreLog::getEventType, eventType.trim());
        }
        wrapper.orderByDesc(CreditScoreLog::getCreatedTime).orderByDesc(CreditScoreLog::getId);

        Page<CreditScoreLog> page = new Page<>(Math.max(pageNum, 1), Math.max(pageSize, 1));
        Page<CreditScoreLog> resultPage = creditScoreLogMapper.selectPage(page, wrapper);
        List<CreditScoreLogDTO> records = resultPage.getRecords().stream()
                .map(this::toLogDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", resultPage.getTotal());
        result.put("pageNum", resultPage.getCurrent());
        result.put("pageSize", resultPage.getSize());
        return result;
    }

    @Override
    public Map<String, Object> getCreditStatistics() {
        List<MerchantCredit> credits = baseMapper.selectList(null);
        int totalMerchants = credits.size();

        BigDecimal averageScore = BigDecimal.ZERO;
        Map<String, Integer> levelDistribution = new LinkedHashMap<>();
        for (CreditLevel level : CreditLevel.values()) {
            levelDistribution.put(level.getCode(), 0);
        }
        BigDecimal totalScore = BigDecimal.ZERO;
        BigDecimal totalCreditAmount = BigDecimal.ZERO;
        BigDecimal totalUsedAmount = BigDecimal.ZERO;
        BigDecimal totalAvailableAmount = BigDecimal.ZERO;
        int[] buckets = new int[5];

        for (MerchantCredit credit : credits) {
            int score = credit.getCreditScore() == null ? 0 : credit.getCreditScore();
            totalScore = totalScore.add(BigDecimal.valueOf(score));
            String level = credit.getCreditLevel() != null
                    ? credit.getCreditLevel()
                    : getCreditLevel(score);
            levelDistribution.merge(level, 1, Integer::sum);
            if (score >= 90) {
                buckets[0]++;
            } else if (score >= 80) {
                buckets[1]++;
            } else if (score >= 70) {
                buckets[2]++;
            } else if (score >= 60) {
                buckets[3]++;
            } else {
                buckets[4]++;
            }
            totalCreditAmount = totalCreditAmount.add(nullToZero(credit.getCreditAmount()));
            totalUsedAmount = totalUsedAmount.add(nullToZero(credit.getUsedAmount()));
            totalAvailableAmount = totalAvailableAmount.add(nullToZero(credit.getAvailableAmount()));
        }
        if (totalMerchants > 0) {
            averageScore = totalScore.divide(BigDecimal.valueOf(totalMerchants), 2, RoundingMode.HALF_UP);
        }

        List<Map<String, Object>> scoreDistribution = new ArrayList<>();
        String[] ranges = {"90-100", "80-89", "70-79", "60-69", "0-59"};
        for (int i = 0; i < ranges.length; i++) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("range", ranges[i]);
            item.put("count", buckets[i]);
            scoreDistribution.add(item);
        }

        List<Map<String, Object>> trend = buildTrend(creditScoreLogMapper.selectList(null));

        Map<String, Object> statistics = new LinkedHashMap<>();
        statistics.put("totalMerchants", totalMerchants);
        statistics.put("averageScore", averageScore);
        statistics.put("levelDistribution", levelDistribution);
        statistics.put("scoreDistribution", scoreDistribution);
        statistics.put("trend", trend);
        statistics.put("totalCreditAmount", totalCreditAmount);
        statistics.put("totalUsedAmount", totalUsedAmount);
        statistics.put("totalAvailableAmount", totalAvailableAmount);
        return statistics;
    }

    @Override
    public void calculateAllCredits() {
        List<MerchantCredit> credits = baseMapper.selectAllCredits();
        for (MerchantCredit credit : credits) {
            try {
                calculateCreditScore(credit.getMerchantId());
            } catch (Exception e) {
                log.error("计算商户信用分失败，merchantId: {}", credit.getMerchantId(), e);
            }
        }
    }

    @Override
    public List<CreditScoreLogDTO> getCreditLogs(Long merchantId) {
        return creditScoreLogMapper.selectByMerchantId(merchantId).stream()
                .map(this::toLogDTO)
                .collect(Collectors.toList());
    }

    private List<Map<String, Object>> buildTrend(List<CreditScoreLog> logs) {
        Map<LocalDate, List<CreditScoreLog>> grouped = logs.stream()
                .filter(item -> item.getCreatedTime() != null)
                .collect(Collectors.groupingBy(item -> item.getCreatedTime().toLocalDate()));
        return grouped.entrySet().stream()
                .sorted(Comparator.comparing(Map.Entry::getKey))
                .map(entry -> {
                    List<CreditScoreLog> dayLogs = entry.getValue();
                    BigDecimal sum = dayLogs.stream()
                            .map(item -> BigDecimal.valueOf(item.getNewScore() == null ? 0 : item.getNewScore()))
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    BigDecimal avg = dayLogs.isEmpty()
                            ? BigDecimal.ZERO
                            : sum.divide(BigDecimal.valueOf(dayLogs.size()), 2, RoundingMode.HALF_UP);
                    Map<String, Object> point = new LinkedHashMap<>();
                    point.put("date", entry.getKey().toString());
                    point.put("count", dayLogs.size());
                    point.put("averageScore", avg);
                    return point;
                })
                .collect(Collectors.toList());
    }

    private void saveLog(Long merchantId, Integer previousScore, Integer newScore,
                         String previousLevel, String newLevel, String eventType,
                         String description, Integer scoreChange, LocalDateTime createdTime) {
        CreditScoreLog scoreLog = new CreditScoreLog();
        scoreLog.setMerchantId(merchantId);
        scoreLog.setPreviousScore(previousScore);
        scoreLog.setNewScore(newScore);
        scoreLog.setPreviousLevel(previousLevel);
        scoreLog.setNewLevel(newLevel);
        scoreLog.setEventType(eventType);
        scoreLog.setEventDescription(description);
        scoreLog.setScoreChange(scoreChange);
        scoreLog.setCreatedTime(createdTime == null ? LocalDateTime.now() : createdTime);
        creditScoreLogMapper.insert(scoreLog);
    }

    private MerchantCreditDTO toDTO(MerchantCredit credit) {
        MerchantCreditDTO dto = new MerchantCreditDTO();
        BeanUtils.copyProperties(credit, dto);
        CreditLevel level = CreditLevel.getByCode(credit.getCreditLevel());
        if (level == null && credit.getCreditScore() != null) {
            level = CreditLevel.getByScore(credit.getCreditScore());
        }
        if (level != null) {
            dto.setCreditLevel(level.getCode());
            dto.setCreditLevelName(level.getName());
        }
        dto.setMerchantName(findMerchantName(credit.getMerchantId()));
        return dto;
    }

    private CreditScoreLogDTO toLogDTO(CreditScoreLog log) {
        CreditScoreLogDTO dto = new CreditScoreLogDTO();
        BeanUtils.copyProperties(log, dto);
        CreditLevel previous = CreditLevel.getByCode(log.getPreviousLevel());
        if (previous != null) {
            dto.setPreviousLevelName(previous.getName());
        }
        CreditLevel current = CreditLevel.getByCode(log.getNewLevel());
        if (current != null) {
            dto.setNewLevelName(current.getName());
        }
        dto.setMerchantName(findMerchantName(log.getMerchantId()));
        return dto;
    }

    private String findMerchantName(Long merchantId) {
        if (merchantId == null) {
            return null;
        }
        try {
            Merchant merchant = merchantMapper.selectById(merchantId);
            return merchant == null ? null : merchant.getName();
        } catch (Exception e) {
            log.warn("查询商户名称失败，merchantId: {}", merchantId);
            return null;
        }
    }

    private BigDecimal defaultScore(BigDecimal value, int fallback) {
        return value == null ? BigDecimal.valueOf(fallback) : value;
    }

    private BigDecimal nullToZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private int clampScore(int score) {
        return Math.max(0, Math.min(100, score));
    }
}
