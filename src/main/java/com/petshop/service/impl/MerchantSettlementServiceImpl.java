package com.petshop.service.impl;

import com.petshop.entity.MerchantSettlement;
import com.petshop.service.impl.MerchantSettlementServiceImpl;


import com.petshop.dto.SettlementConfirmRequest;
import com.petshop.service.MerchantSettlementService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MerchantSettlementServiceImpl implements MerchantSettlementService {

    @Override
    public MerchantSettlement generateMonthlySettlement(Long merchantId, String period) {
        return null;
    }

    @Override
    public MerchantSettlement confirmSettlement(Long settlementId, SettlementConfirmRequest request) {
        return null;
    }

    @Override
    public MerchantSettlement raiseObjection(Long settlementId, String reason) {
        return null;
    }

    @Override
    public MerchantSettlement getSettlementById(Long settlementId) {
        return null;
    }

    @Override
    public List<MerchantSettlement> getSettlementsByMerchant(Long merchantId) {
        return List.of();
    }

    @Override
    public List<MerchantSettlement> getSettlementsByMerchantAndStatus(Long merchantId, String status) {
        return List.of();
    }

    @Override
    public void handleObjection(Long settlementId, String status, String result) {
        // TODO: implement
    }
}
