package com.petshop.service.bi.impl;

import com.petshop.service.bi.MerchantWeightService;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.bi.MerchantWeight;
import com.petshop.mapper.bi.MerchantWeightMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MerchantWeightServiceImpl extends ServiceImpl<MerchantWeightMapper, MerchantWeight> implements MerchantWeightService {

    @Override
    public MerchantWeight getMerchantWeight(Long merchantId) {
        log.info("获取商家权重：merchantId={}", merchantId);
        return getById(merchantId);
    }

    @Override
    public MerchantWeight updateMerchantWeight(Long merchantId, BigDecimal weightScore, String reason) {
        log.info("更新商家权重：merchantId={}, weightScore={}, reason={}", merchantId, weightScore, reason);
        MerchantWeight weight = getById(merchantId);
        if (weight == null) {
            weight = new MerchantWeight();
            weight.setMerchantId(merchantId);
        }
        weight.setWeightScore(weightScore);
        weight.setRemark(reason);
        saveOrUpdate(weight);
        return weight;
    }

    @Override
    public void demoteMerchant(Long merchantId, BigDecimal rate, String reason, Integer days) {
        log.info("降权商家：merchantId={}, rate={}, reason={}, days={}", merchantId, rate, reason, days);
        MerchantWeight weight = getById(merchantId);
        if (weight != null) {
            weight.setPenaltyScore(rate);
            weight.setPenaltyReason(reason);
            weight.setIsActive(false);
            updateById(weight);
        }
    }

    @Override
    public void restoreMerchant(Long merchantId) {
        log.info("恢复商家：merchantId={}", merchantId);
        MerchantWeight weight = getById(merchantId);
        if (weight != null) {
            weight.setPenaltyScore(null);
            weight.setPenaltyReason(null);
            weight.setIsActive(true);
            updateById(weight);
        }
    }

    @Override
    public List<MerchantWeight> getMerchantWeights(Boolean isActive) {
        log.info("获取商家权重列表：isActive={}", isActive);
        return list();
    }
}
