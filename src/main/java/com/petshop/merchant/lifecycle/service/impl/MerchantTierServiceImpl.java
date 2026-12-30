package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.MerchantTierService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.merchant.lifecycle.dto.*;
import com.petshop.merchant.lifecycle.entity.MerchantTier;
import com.petshop.merchant.lifecycle.entity.TierBenefits;
import com.petshop.merchant.lifecycle.entity.TierChangeLog;
import com.petshop.merchant.lifecycle.enums.CreditLevel;
import com.petshop.merchant.lifecycle.enums.TierLevel;
import com.petshop.merchant.lifecycle.mapper.MerchantTierMapper;
import com.petshop.merchant.lifecycle.mapper.TierBenefitsMapper;
import com.petshop.merchant.lifecycle.mapper.TierChangeLogMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 商户分层服务实现类
 * 
 * 实现商户分层管理的核心业务逻辑，包括分层计算、调整、权益管理、统计等
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantTierServiceImpl extends ServiceImpl<MerchantTierMapper, MerchantTier>
        implements MerchantTierService {

    private final TierBenefitsMapper tierBenefitsMapper;
    private final TierChangeLogMapper tierChangeLogMapper;

    @Override
    public MerchantTierDTO getTierByMerchantId(Long merchantId) {
        log.info("查询商户分层，merchantId: {}", merchantId);

        MerchantTier tier = baseMapper.selectByMerchantId(merchantId);
        if (tier == null) {
            return null;
        }

        MerchantTierDTO dto = convertToDTO(tier);

        List<TierBenefits> benefits = tierBenefitsMapper.selectByTierLevel(tier.getTierLevel());
        if (benefits != null && !benefits.isEmpty()) {
            List<TierBenefitsDTO> benefitDTOs = benefits.stream()
                    .map(this::convertBenefitToDTO)
                    .collect(Collectors.toList());
            dto.setBenefits(benefitDTOs);
        }

        return dto;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String calculateTier(Long merchantId, Integer creditScore, BigDecimal monthlyGmv) {
        log.info("计算商户分层，merchantId: {}, creditScore: {}, monthlyGmv: {}", merchantId, creditScore, monthlyGmv);

        String newTier = determineTierByCreditAndGmv(creditScore, monthlyGmv);
        log.info("计算结果：{}", newTier);

        MerchantTier tier = baseMapper.selectByMerchantId(merchantId);
        String previousTier = tier != null ? tier.getTierLevel() : null;

        if (tier == null) {
            tier = new MerchantTier();
            tier.setMerchantId(merchantId);
            tier.setTierLevel(newTier);
            tier.setMonthlyGmv(monthlyGmv);
            tier.setTierStartTime(LocalDateTime.now());
            tier.setTrafficBoost(getTrafficBoostByTier(newTier));
            tier.setCommissionRate(getCommissionRateByTier(newTier));
            tier.setAutoUpgrade(true);
            tier.setAutoDowngrade(true);
            save(tier);

            saveTierChangeLog(merchantId, null, newTier, "INITIAL",
                    "初始分层", monthlyGmv, creditScore);
        } else if (!newTier.equals(tier.getTierLevel())) {
            String changeType = isUpgrade(previousTier, newTier) ? "UPGRADE" : "DOWNGRADE";
            String reason = changeType.equals("UPGRADE") ? "满足升级条件" : "满足降级条件";

            tier.setTierLevel(newTier);
            tier.setMonthlyGmv(monthlyGmv);
            tier.setTierStartTime(LocalDateTime.now());
            tier.setTrafficBoost(getTrafficBoostByTier(newTier));
            tier.setCommissionRate(getCommissionRateByTier(newTier));
            updateById(tier);

            saveTierChangeLog(merchantId, previousTier, newTier, changeType,
                    reason, monthlyGmv, creditScore);
        } else {
            tier.setMonthlyGmv(monthlyGmv);
            tier.setTrafficBoost(getTrafficBoostByTier(newTier));
            tier.setCommissionRate(getCommissionRateByTier(newTier));
            updateById(tier);
        }

        return newTier;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantTierDTO adjustTier(TierAdjustRequest request) {
        log.info("手动调整商户分层，merchantId: {}, targetTier: {}", request.getMerchantId(), request.getTargetTier());

        String targetTier = request.getTargetTier();
        if (TierLevel.getByCode(targetTier) == null) {
            throw new IllegalArgumentException("无效的目标分层等级：" + targetTier);
        }

        MerchantTier tier = baseMapper.selectByMerchantId(request.getMerchantId());
        String previousTier = tier == null ? null : tier.getTierLevel();

        if (targetTier.equals(previousTier)) {
            return convertToDTO(tier);
        }

        if (tier == null) {
            tier = new MerchantTier();
            tier.setMerchantId(request.getMerchantId());
            tier.setMonthlyGmv(BigDecimal.ZERO);
            tier.setAutoUpgrade(true);
            tier.setAutoDowngrade(true);
        }
        tier.setTierLevel(targetTier);
        tier.setTierStartTime(LocalDateTime.now());
        tier.setTrafficBoost(getTrafficBoostByTier(targetTier));
        tier.setCommissionRate(getCommissionRateByTier(targetTier));
        if (tier.getId() == null) {
            save(tier);
        } else {
            updateById(tier);
        }

        saveTierChangeLog(request.getMerchantId(), previousTier, targetTier,
                "MANUAL_ADJUST", request.getReason(), tier.getMonthlyGmv(), null);

        log.info("分层调整完成，{} -> {}", previousTier, targetTier);

        return convertToDTO(tier);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateTierBenefits(String tierLevel, List<TierBenefitsDTO> benefits) {
        log.info("更新分层权益，tierLevel: {}", tierLevel);

        LambdaQueryWrapper<TierBenefits> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(TierBenefits::getTierLevel, tierLevel);
        tierBenefitsMapper.delete(wrapper);

        if (benefits != null && !benefits.isEmpty()) {
            List<TierBenefits> entities = benefits.stream().map(dto -> {
                TierBenefits entity = new TierBenefits();
                BeanUtils.copyProperties(dto, entity);
                entity.setTierLevel(tierLevel);
                if (entity.getIsActive() == null) {
                    entity.setIsActive(true);
                }
                return entity;
            }).collect(Collectors.toList());

            for (TierBenefits entity : entities) {
                tierBenefitsMapper.insert(entity);
            }
        }

        log.info("分层权益更新完成");
    }

    @Override
    public List<TierBenefitsDTO> getTierBenefits(String tierLevel) {
        List<TierBenefits> benefits = tierBenefitsMapper.selectByTierLevel(tierLevel);
        return benefits.stream()
                .map(this::convertBenefitToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getTierList(String tierLevel, int pageNum, int pageSize) {
        LambdaQueryWrapper<MerchantTier> wrapper = new LambdaQueryWrapper<>();
        if (tierLevel != null && !tierLevel.isEmpty()) {
            wrapper.eq(MerchantTier::getTierLevel, tierLevel);
        }
        wrapper.orderByDesc(MerchantTier::getMonthlyGmv);

        Page<MerchantTier> page = new Page<>(pageNum, pageSize);
        Page<MerchantTier> resultPage = baseMapper.selectPage(page, wrapper);

        List<MerchantTierDTO> dtoList = resultPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("records", dtoList);
        result.put("total", resultPage.getTotal());
        result.put("pageNum", resultPage.getCurrent());
        result.put("pageSize", resultPage.getSize());
        return result;
    }

    @Override
    public TierStatisticsDTO getTierStatistics() {
        TierStatisticsDTO statistics = new TierStatisticsDTO();

        List<Map<String, Object>> tierCounts = baseMapper.countByTierLevel();
        Map<String, Integer> tierMerchantCount = new LinkedHashMap<>();
        Map<String, BigDecimal> tierPercentage = new LinkedHashMap<>();
        Map<String, BigDecimal> tierGmvSum = new LinkedHashMap<>();

        for (TierLevel tier : TierLevel.values()) {
            tierMerchantCount.put(tier.getCode(), 0);
        }

        int totalMerchants = 0;
        BigDecimal totalGmv = BigDecimal.ZERO;

        for (Map<String, Object> row : tierCounts) {
            Object tierValue = row.get("tier_level") != null ? row.get("tier_level") : row.get("tierLevel");
            Object countValue = row.get("count") != null ? row.get("count") : row.get("COUNT");
            if (tierValue == null || !(countValue instanceof Number)) {
                continue;
            }
            String tier = tierValue.toString();
            int count = ((Number) countValue).intValue();
            tierMerchantCount.put(tier, count);
            totalMerchants += count;
        }

        for (Map.Entry<String, Integer> entry : tierMerchantCount.entrySet()) {
            BigDecimal percentage = totalMerchants > 0
                    ? BigDecimal.valueOf(entry.getValue())
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(totalMerchants), 2, BigDecimal.ROUND_HALF_UP)
                    : BigDecimal.ZERO;
            tierPercentage.put(entry.getKey(), percentage);
        }

        for (TierLevel tier : TierLevel.values()) {
            LambdaQueryWrapper<MerchantTier> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(MerchantTier::getTierLevel, tier.getCode());
            List<MerchantTier> tiers = baseMapper.selectList(wrapper);

            BigDecimal gmvSum = tiers.stream()
                    .map(MerchantTier::getMonthlyGmv)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            tierGmvSum.put(tier.getCode(), gmvSum);
            totalGmv = totalGmv.add(gmvSum);
        }

        statistics.setTotalMerchants(totalMerchants);
        statistics.setTierMerchantCount(tierMerchantCount);
        statistics.setTierPercentage(tierPercentage);
        statistics.setTotalMonthlyGmv(totalGmv);
        statistics.setTierGmvSum(tierGmvSum);

        List<MerchantTier> allTiers = baseMapper.selectAllTiers();
        long rateCount = allTiers.stream().filter(t -> t.getCommissionRate() != null).count();
        BigDecimal avgCommission = BigDecimal.ZERO;
        if (rateCount > 0) {
            BigDecimal rateSum = allTiers.stream()
                    .map(MerchantTier::getCommissionRate)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            avgCommission = rateSum.divide(BigDecimal.valueOf(rateCount), 2, BigDecimal.ROUND_HALF_UP);
        }
        statistics.setAvgCommissionRate(avgCommission);

        statistics.setUpgradeCountThisMonth(tierChangeLogMapper.countUpgradeThisMonth());
        statistics.setDowngradeCountThisMonth(tierChangeLogMapper.countDowngradeThisMonth());

        Map<String, Object> changeStats = new LinkedHashMap<>();
        changeStats.put("upgrade", statistics.getUpgradeCountThisMonth());
        changeStats.put("downgrade", statistics.getDowngradeCountThisMonth());
        statistics.setTierChangeStats(changeStats);

        return statistics;
    }

    @Override
    public List<Map<String, Object>> getTierRules() {
        List<Map<String, Object>> rules = new ArrayList<>();
        for (TierLevel tier : TierLevel.values()) {
            Map<String, Object> rule = new LinkedHashMap<>();
            rule.put("level", tier.getCode());
            rule.put("name", tier.getDescription());
            rule.put("minGmv", getMinGmvForTier(tier.getCode()));
            rule.put("trafficBoost", getTrafficBoostByTier(tier.getCode()));
            rule.put("commissionRate", getCommissionRateByTier(tier.getCode()));
            String creditRequirement = switch (tier.getCode()) {
                case "DIAMOND" -> "EXCELLENT";
                case "PLATINUM" -> "EXCELLENT";
                case "GOLD" -> "GOOD";
                case "SILVER" -> "GOOD";
                default -> "ANY";
            };
            rule.put("creditRequirement", creditRequirement);
            rules.add(rule);
        }
        return rules;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void autoAdjustTiers() {
        log.info("开始自动调整商户分层");

        List<MerchantTier> allTiers = baseMapper.selectAllTiers();

        for (MerchantTier tier : allTiers) {
            try {
                String currentTier = tier.getTierLevel();
                BigDecimal gmv = tier.getMonthlyGmv() != null ? tier.getMonthlyGmv() : BigDecimal.ZERO;

                if (gmv.compareTo(getMinGmvForTier("DIAMOND")) >= 0 && !currentTier.equals("DIAMOND")) {
                    adjustTierForMerchant(tier, "DIAMOND", "UPGRADE", "月 GMV 达到钻石级标准");
                } else if (gmv.compareTo(getMinGmvForTier("PLATINUM")) >= 0 && gmv.compareTo(getMinGmvForTier("DIAMOND")) < 0 && !currentTier.equals("PLATINUM")) {
                    adjustTierForMerchant(tier, "PLATINUM", "UPGRADE", "月 GMV 达到白金级标准");
                } else if (gmv.compareTo(getMinGmvForTier("GOLD")) >= 0 && gmv.compareTo(getMinGmvForTier("PLATINUM")) < 0 && !currentTier.equals("GOLD")) {
                    adjustTierForMerchant(tier, "GOLD", "UPGRADE", "月 GMV 达到黄金级标准");
                } else if (gmv.compareTo(getMinGmvForTier("SILVER")) >= 0 && gmv.compareTo(getMinGmvForTier("GOLD")) < 0 && !currentTier.equals("SILVER")) {
                    adjustTierForMerchant(tier, "SILVER", "UPGRADE", "月 GMV 达到白银级标准");
                } else if (gmv.compareTo(getMinGmvForTier("SILVER")) < 0 && !currentTier.equals("BRONZE")) {
                    adjustTierForMerchant(tier, "BRONZE", "DOWNGRADE", "月 GMV 低于白银级标准");
                }
            } catch (Exception e) {
                log.error("自动调整商户分层失败，merchantId: {}", tier.getMerchantId(), e);
            }
        }

        log.info("自动调整商户分层完成");
    }

    @Override
    public List<TierChangeLogDTO> getTierChangeLogs(Long merchantId) {
        List<TierChangeLog> logs = tierChangeLogMapper.selectByMerchantId(merchantId);
        return logs.stream()
                .map(this::convertChangeLogToDTO)
                .collect(Collectors.toList());
    }

    private String determineTierByCreditAndGmv(Integer creditScore, BigDecimal monthlyGmv) {
        if (creditScore == null) {
            creditScore = 0;
        }
        if (monthlyGmv == null) {
            monthlyGmv = BigDecimal.ZERO;
        }

        CreditLevel creditLevel = CreditLevel.getByScore(creditScore);

        if (creditLevel == CreditLevel.EXCELLENT && monthlyGmv.compareTo(BigDecimal.valueOf(100000)) > 0) {
            return "DIAMOND";
        } else if (creditLevel == CreditLevel.EXCELLENT && monthlyGmv.compareTo(BigDecimal.valueOf(50000)) > 0) {
            return "PLATINUM";
        } else if (creditLevel == CreditLevel.GOOD && monthlyGmv.compareTo(BigDecimal.valueOf(50000)) > 0) {
            return "GOLD";
        } else if (creditLevel == CreditLevel.GOOD) {
            return "SILVER";
        } else {
            return "BRONZE";
        }
    }

    private boolean isUpgrade(String previousTier, String newTier) {
        if (previousTier == null) {
            return true;
        }
        return getTierOrder(newTier) > getTierOrder(previousTier);
    }

    private int getTierOrder(String tier) {
        return switch (tier) {
            case "BRONZE" -> 1;
            case "SILVER" -> 2;
            case "GOLD" -> 3;
            case "PLATINUM" -> 4;
            case "DIAMOND" -> 5;
            default -> 0;
        };
    }

    private int getTrafficBoostByTier(String tier) {
        return switch (tier) {
            case "DIAMOND" -> 50;
            case "PLATINUM" -> 40;
            case "GOLD" -> 30;
            case "SILVER" -> 20;
            case "BRONZE" -> 0;
            default -> 0;
        };
    }

    private BigDecimal getCommissionRateByTier(String tier) {
        return switch (tier) {
            case "DIAMOND" -> new BigDecimal("3.00");
            case "PLATINUM" -> new BigDecimal("4.00");
            case "GOLD" -> new BigDecimal("5.00");
            case "SILVER" -> new BigDecimal("6.00");
            case "BRONZE" -> new BigDecimal("8.00");
            default -> new BigDecimal("8.00");
        };
    }

    private BigDecimal getMinGmvForTier(String tier) {
        return switch (tier) {
            case "DIAMOND" -> new BigDecimal("100000");
            case "PLATINUM" -> new BigDecimal("50000");
            case "GOLD" -> new BigDecimal("30000");
            case "SILVER" -> new BigDecimal("10000");
            case "BRONZE" -> BigDecimal.ZERO;
            default -> BigDecimal.ZERO;
        };
    }

    private void adjustTierForMerchant(MerchantTier tier, String newTier, String changeType, String reason) {
        String previousTier = tier.getTierLevel();

        if (previousTier.equals(newTier)) {
            return;
        }

        tier.setTierLevel(newTier);
        tier.setTierStartTime(LocalDateTime.now());
        tier.setTrafficBoost(getTrafficBoostByTier(newTier));
        tier.setCommissionRate(getCommissionRateByTier(newTier));
        updateById(tier);

        saveTierChangeLog(tier.getMerchantId(), previousTier, newTier, changeType,
                reason, tier.getMonthlyGmv(), null);

        log.info("自动调整分层完成，merchantId: {}, {} -> {}, 原因: {}",
                tier.getMerchantId(), previousTier, newTier, reason);
    }

    private void saveTierChangeLog(Long merchantId, String previousTier, String newTier,
            String changeType, String reason, BigDecimal gmvAtChange, Integer creditScoreAtChange) {
        TierChangeLog changeLog = new TierChangeLog();
        changeLog.setMerchantId(merchantId);
        changeLog.setPreviousTier(previousTier);
        changeLog.setNewTier(newTier);
        changeLog.setChangeType(changeType);
        changeLog.setChangeReason(reason);
        changeLog.setGmvAtChange(gmvAtChange);
        changeLog.setCreditScoreAtChange(creditScoreAtChange);
        changeLog.setCreatedTime(LocalDateTime.now());
        tierChangeLogMapper.insert(changeLog);
    }

    private MerchantTierDTO convertToDTO(MerchantTier entity) {
        MerchantTierDTO dto = new MerchantTierDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        return dto;
    }

    private TierBenefitsDTO convertBenefitToDTO(TierBenefits entity) {
        TierBenefitsDTO dto = new TierBenefitsDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel tierLevel = TierLevel.getByCode(entity.getTierLevel());
        if (tierLevel != null) {
            dto.setTierLevelName(tierLevel.getDescription());
        }

        dto.setBenefitTypeName(getBenefitTypeName(entity.getBenefitType()));

        return dto;
    }

    private TierChangeLogDTO convertChangeLogToDTO(TierChangeLog entity) {
        TierChangeLogDTO dto = new TierChangeLogDTO();
        BeanUtils.copyProperties(entity, dto);

        TierLevel previousTier = TierLevel.getByCode(entity.getPreviousTier());
        if (previousTier != null) {
            dto.setPreviousTierName(previousTier.getDescription());
        }

        TierLevel newTier = TierLevel.getByCode(entity.getNewTier());
        if (newTier != null) {
            dto.setNewTierName(newTier.getDescription());
        }

        dto.setChangeTypeName(getChangeTypeName(entity.getChangeType()));

        return dto;
    }

    private String getBenefitTypeName(String benefitType) {
        if (benefitType == null) {
            return null;
        }
        return switch (benefitType) {
            case "TRAFFIC_BOOST" -> "流量倾斜";
            case "COMMISSION_DISCOUNT" -> "佣金折扣";
            case "PRIORITY_SUPPORT" -> "优先客服";
            case "ACTIVITY_PRIORITY" -> "活动优先参与";
            case "EXCLUSIVE_SERVICE" -> "专属服务";
            case "PROMOTION_BONUS" -> "推广加成";
            default -> benefitType;
        };
    }

    private String getChangeTypeName(String changeType) {
        if (changeType == null) {
            return null;
        }
        return switch (changeType) {
            case "UPGRADE" -> "升级";
            case "DOWNGRADE" -> "降级";
            case "MANUAL_ADJUST" -> "手动调整";
            case "INITIAL" -> "初始分层";
            default -> changeType;
        };
    }
}
