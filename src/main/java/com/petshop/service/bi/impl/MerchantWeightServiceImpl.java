package com.petshop.service.bi.impl;

import com.petshop.entity.bi.MerchantWeight;
import com.petshop.mapper.bi.MerchantWeightMapper;
import com.petshop.service.bi.MerchantWeightService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantWeightServiceImpl implements MerchantWeightService {

    private final MerchantWeightMapper merchantWeightMapper;

    @Override
    public MerchantWeight getMerchantWeight(Long merchantId) {
        MerchantWeight weight = merchantWeightMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                .eq(MerchantWeight::getMerchantId, merchantId)
        );
        
        if (weight == null) {
            weight = createDefaultMerchantWeight(merchantId);
        }
        
        return weight;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantWeight updateMerchantWeight(Long merchantId, BigDecimal weightScore, String reason) {
        MerchantWeight weight = merchantWeightMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                .eq(MerchantWeight::getMerchantId, merchantId)
        );

        if (weight == null) {
            weight = createDefaultMerchantWeight(merchantId);
        }

        weight.setWeightScore(weightScore);
        
        BigDecimal penaltyScore = BigDecimal.valueOf(100).subtract(weightScore);
        if (penaltyScore.compareTo(BigDecimal.ZERO) < 0) {
            penaltyScore = BigDecimal.ZERO;
        }
        weight.setPenaltyScore(penaltyScore);
        
        BigDecimal searchWeight = weightScore;
        if (searchWeight.compareTo(BigDecimal.ZERO) < 0) {
            searchWeight = BigDecimal.ZERO;
        }
        weight.setSearchWeight(searchWeight);

        weight.setRemark(reason);
        weight.setUpdatedAt(LocalDateTime.now());

        merchantWeightMapper.updateById(weight);

        log.info("更新商家权重：merchantId={}, weightScore={}, reason={}", merchantId, weightScore, reason);

        return weight;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void demoteMerchant(Long merchantId, BigDecimal rate, String reason, Integer days) {
        MerchantWeight weight = getMerchantWeight(merchantId);

        BigDecimal currentPenalty = weight.getPenaltyScore() != null ? weight.getPenaltyScore() : BigDecimal.ZERO;
        BigDecimal newPenalty = currentPenalty.add(rate);
        if (newPenalty.compareTo(BigDecimal.valueOf(100)) > 0) {
            newPenalty = BigDecimal.valueOf(100);
        }

        weight.setPenaltyScore(newPenalty);

        BigDecimal newWeightScore = BigDecimal.valueOf(100).subtract(newPenalty);
        weight.setWeightScore(newWeightScore);

        BigDecimal newSearchWeight = newWeightScore;
        if (newSearchWeight.compareTo(BigDecimal.ZERO) < 0) {
            newSearchWeight = BigDecimal.ZERO;
        }
        weight.setSearchWeight(newSearchWeight);

        if (days != null && days > 0) {
            weight.setPenaltyStartTime(LocalDateTime.now());
            weight.setPenaltyEndTime(LocalDateTime.now().plusDays(days));
        }

        weight.setPenaltyReason(reason);
        weight.setRemark("降权处罚：" + reason);
        weight.setUpdatedAt(LocalDateTime.now());

        if (newWeightScore.compareTo(BigDecimal.valueOf(50)) < 0) {
            weight.setIsActive(false);
            weight.setStatus("PENALTY");
        }

        merchantWeightMapper.updateById(weight);

        log.info("商家降权：merchantId={}, rate={}, days={}, reason={}, newWeightScore={}",
            merchantId, rate, days, reason, newWeightScore);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void restoreMerchant(Long merchantId) {
        MerchantWeight weight = merchantWeightMapper.selectOne(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight>()
                .eq(MerchantWeight::getMerchantId, merchantId)
        );

        if (weight == null) {
            log.warn("商家权重记录不存在，无法恢复：merchantId={}", merchantId);
            return;
        }

        weight.setPenaltyScore(BigDecimal.ZERO);
        weight.setWeightScore(BigDecimal.valueOf(100));
        weight.setSearchWeight(BigDecimal.valueOf(100));
        weight.setPenaltyReason(null);
        weight.setPenaltyStartTime(null);
        weight.setPenaltyEndTime(null);
        weight.setIsActive(true);
        weight.setStatus("NORMAL");
        weight.setRemark("权重已恢复");
        weight.setUpdatedAt(LocalDateTime.now());

        merchantWeightMapper.updateById(weight);

        log.info("恢复商家权重：merchantId={}", merchantId);
    }

    @Override
    public List<MerchantWeight> getMerchantWeights(Boolean isActive) {
        com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<MerchantWeight> wrapper =
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<>();
        
        if (isActive != null) {
            wrapper.eq(MerchantWeight::getIsActive, isActive);
        }
        
        wrapper.orderByDesc(MerchantWeight::getWeightScore);
        
        return merchantWeightMapper.selectList(wrapper);
    }

    private MerchantWeight createDefaultMerchantWeight(Long merchantId) {
        MerchantWeight weight = new MerchantWeight();
        weight.setMerchantId(merchantId);
        weight.setWeightScore(BigDecimal.valueOf(100));
        weight.setSearchWeight(BigDecimal.valueOf(100));
        weight.setPenaltyScore(BigDecimal.ZERO);
        weight.setIsActive(true);
        weight.setStatus("NORMAL");
        weight.setCreatedAt(LocalDateTime.now());
        weight.setUpdatedAt(LocalDateTime.now());
        
        merchantWeightMapper.insert(weight);
        
        log.info("创建默认商家权重：merchantId={}", merchantId);
        
        return weight;
    }
}
