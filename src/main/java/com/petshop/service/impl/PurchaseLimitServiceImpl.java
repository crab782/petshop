package com.petshop.service.impl;

import com.petshop.entity.ProductOrder;
import com.petshop.service.impl.PurchaseLimitServiceImpl;


import com.petshop.service.PurchaseLimitService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PurchaseLimitServiceImpl implements PurchaseLimitService {

    @Override
    public boolean checkPurchaseLimit(Integer userId, Integer productId, int quantity, Integer purchaseLimit) {
        return false;
    }

    @Override
    public int getUserPurchasedQuantity(Integer userId, Integer productId) {
        return 0;
    }

    @Override
    public List<ProductOrder> getUserProductOrders(Integer userId, Integer productId) {
        return List.of();
    }

    @Override
    public int getAvailableQuantity(Integer userId, Integer productId, Integer purchaseLimit) {
        return 0;
    }

    @Override
    public boolean checkRegionRestriction(Integer productId, String region) {
        return false;
    }

    @Override
    public List<String> getRestrictedRegions(Integer productId) {
        return List.of();
    }
}
