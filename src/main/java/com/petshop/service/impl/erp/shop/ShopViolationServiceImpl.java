package com.petshop.service.impl.erp.shop;

import com.petshop.entity.ShopViolation;
import com.petshop.service.impl.erp.shop.ShopViolationServiceImpl;


import com.petshop.service.erp.shop.ShopViolationService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ShopViolationServiceImpl implements ShopViolationService {

    @Override
    public ApiResponse<Map<String, Object>> getShopViolationPage(Long shopId, Integer violationType, Integer status, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ShopViolation> getShopViolationDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ShopViolation> createShopViolation(ShopViolation shopViolation) {
        return null;
    }

    @Override
    public ApiResponse<ShopViolation> updateShopViolation(ShopViolation shopViolation) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteShopViolation(Long id) {
        return null;
    }

    @Override
    public ApiResponse<String> processViolation(Long id, Integer penaltyType, Double penaltyAmount, String description) {
        return null;
    }

    @Override
    public ApiResponse<String> processAppeal(Long id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<List<ShopViolation>> getShopViolationHistory(Long shopId) {
        return List.of();
    }

    @Override
    public ApiResponse<Map<String, Object>> getViolationStatistics(Long shopId) {
        return Map.of();
    }

    @Override
    public ApiResponse<String> cancelViolation(Long id, String reason) {
        return null;
    }
}
