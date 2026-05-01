package com.petshop.service.bi;

import com.petshop.entity.bi.MerchantWeight;

import java.math.BigDecimal;
import java.util.List;

public interface MerchantWeightService {

    MerchantWeight getMerchantWeight(Long merchantId);

    MerchantWeight updateMerchantWeight(Long merchantId, BigDecimal weightScore, String reason);

    void demoteMerchant(Long merchantId, BigDecimal rate, String reason, Integer days);

    void restoreMerchant(Long merchantId);

    List<MerchantWeight> getMerchantWeights(Boolean isActive);
}
