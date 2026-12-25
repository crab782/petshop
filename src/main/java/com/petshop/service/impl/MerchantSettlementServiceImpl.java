package com.petshop.service.impl;

import com.petshop.service.MerchantSettlementService;
import com.petshop.dto.SettlementConfirmRequest;
import com.petshop.entity.MerchantSettlement;
import java.util.List;
import org.springframework.stereotype.Service;

@Service("merchantSettlementServiceImpl_com_petshop_service_impl")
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
        // TODO
    }

}