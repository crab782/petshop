package com.petshop.service.impl.erp.purchase;

import com.petshop.service.impl.erp.purchase.PurchasePlanServiceImpl;


import com.petshop.service.erp.purchase.PurchasePlanService;


import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.PurchasePlan;

import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PurchasePlanServiceImpl implements PurchasePlanService {

    @Override
    public ApiResponse<PurchasePlan> createPurchasePlan(PurchasePlan purchasePlan) {
        return null;
    }

    @Override
    public ApiResponse<PurchasePlan> updatePurchasePlan(PurchasePlan purchasePlan) {
        return null;
    }

    @Override
    public ApiResponse<String> deletePurchasePlan(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<List<PurchasePlan>> getPurchasePlanList(Integer merchantId, String status, LocalDateTime startDate, LocalDateTime endDate) {
        return List.of();
    }

    @Override
    public ApiResponse<PurchasePlan> getPurchasePlanDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<List<PurchasePlan>> generatePurchaseSuggestions(Integer merchantId) {
        return List.of();
    }

    @Override
    public ApiResponse<String> auditPurchasePlan(Integer id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<String> executePurchasePlan(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<String> cancelPurchasePlan(Integer id, String reason) {
        return null;
    }
}
