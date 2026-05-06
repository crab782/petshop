package com.petshop.service.impl.erp.shop;

import com.petshop.entity.ShopClosure;
import com.petshop.service.impl.erp.shop.ShopClosureServiceImpl;


import com.petshop.service.erp.shop.ShopClosureService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ShopClosureServiceImpl implements ShopClosureService {

    @Override
    public ApiResponse<Map<String, Object>> getShopClosurePage(Long shopId, Integer status, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ShopClosure> getShopClosureDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ShopClosure> createShopClosure(ShopClosure shopClosure) {
        return null;
    }

    @Override
    public ApiResponse<String> applyClosure(Long shopId, String reason, Integer type, Integer days) {
        return null;
    }

    @Override
    public ApiResponse<String> approveClosure(Long id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<String> reopenShop(Long shopId, String reason) {
        return null;
    }

    @Override
    public ApiResponse<List<ShopClosure>> getShopClosureHistory(Long shopId) {
        return List.of();
    }

    @Override
    public ApiResponse<List<ShopClosure>> getClosingShops() {
        return List.of();
    }
}
