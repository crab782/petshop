package com.petshop.service;

import com.petshop.dto.SettlementConfirmRequest;
import com.petshop.entity.MerchantSettlement;

import java.util.List;

public interface MerchantSettlementService {

    MerchantSettlement generateMonthlySettlement(Long merchantId, String period);

    MerchantSettlement confirmSettlement(Long settlementId, SettlementConfirmRequest request);

    MerchantSettlement raiseObjection(Long settlementId, String reason);

    MerchantSettlement getSettlementById(Long settlementId);

    List<MerchantSettlement> getSettlementsByMerchant(Long merchantId);

    List<MerchantSettlement> getSettlementsByMerchantAndStatus(Long merchantId, String status);

    void handleObjection(Long settlementId, String status, String result);
}
