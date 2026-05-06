package com.petshop.service.impl.bi;

import com.petshop.entity.bi.MerchantWeight;
import com.petshop.service.bi.impl.MerchantWeightServiceImpl;


import com.petshop.service.bi.MerchantWeightService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MerchantWeightServiceImpl implements MerchantWeightService {

    @Override
    public MerchantWeight getMerchantWeight(Long merchantId) {
        return null;
    }

    @Override
    public MerchantWeight updateMerchantWeight(Long merchantId, BigDecimal weightScore, String reason) {
        return null;
    }

    @Override
    public void demoteMerchant(Long merchantId, BigDecimal rate, String reason, Integer days) {
        // TODO: implement
    }

    @Override
    public void restoreMerchant(Long merchantId) {
        // TODO: implement
    }

    @Override
    public List<MerchantWeight> getMerchantWeights(Boolean isActive) {
        return List.of();
    }
}
