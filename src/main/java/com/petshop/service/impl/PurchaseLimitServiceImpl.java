package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Product;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.ProductOrderItem;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.ProductOrderItemMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.service.PurchaseLimitService;
import com.petshop.util.RegionUtils;
import org.springframework.stereotype.Service;

import jakarta.annotation.Resource;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PurchaseLimitServiceImpl implements PurchaseLimitService {

    @Resource
    private ProductOrderMapper productOrderMapper;

    @Resource
    private ProductMapper productMapper;

    @Resource
    private ProductOrderItemMapper productOrderItemMapper;

    @Override
    public boolean checkPurchaseLimit(Integer userId, Integer productId, int quantity, Integer purchaseLimit) {
        if (purchaseLimit == null || purchaseLimit <= 0) {
            return true;
        }

        int purchasedQuantity = getUserPurchasedQuantity(userId, productId);
        int totalQuantity = purchasedQuantity + quantity;

        if (totalQuantity > purchaseLimit) {
            throw new BusinessException(
                "该商品限购" + purchaseLimit + "件，您已购买" + purchasedQuantity + 
                "件，最多还能购买" + (purchaseLimit - purchasedQuantity) + "件"
            );
        }

        return true;
    }

    @Override
    public int getUserPurchasedQuantity(Integer userId, Integer productId) {
        List<ProductOrder> orders = productOrderMapper.selectList(
            new LambdaQueryWrapper<ProductOrder>()
                .eq(ProductOrder::getUserId, userId)
                .eq(ProductOrder::getStatus, "completed")
        );

        if (orders.isEmpty()) {
            return 0;
        }

        List<Integer> orderIds = orders.stream()
                .map(ProductOrder::getId)
                .collect(Collectors.toList());

        List<ProductOrderItem> orderItems = productOrderItemMapper.selectByOrderIds(orderIds);
        
        return orderItems.stream()
                .filter(item -> productId.equals(item.getProductId()))
                .mapToInt(ProductOrderItem::getQuantity)
                .sum();
    }

    @Override
    public List<ProductOrder> getUserProductOrders(Integer userId, Integer productId) {
        return productOrderMapper.selectList(
            new LambdaQueryWrapper<ProductOrder>()
                .eq(ProductOrder::getUserId, userId)
                .eq(ProductOrder::getStatus, "completed")
        );
    }

    @Override
    public int getAvailableQuantity(Integer userId, Integer productId, Integer purchaseLimit) {
        if (purchaseLimit == null || purchaseLimit <= 0) {
            return Integer.MAX_VALUE;
        }

        int purchasedQuantity = getUserPurchasedQuantity(userId, productId);
        int available = purchaseLimit - purchasedQuantity;

        return Math.max(0, available);
    }

    @Override
    public boolean checkRegionRestriction(Integer productId, String region) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new BusinessException("商品不存在");
        }

        String restrictedRegions = product.getRestrictedRegions();
        
        if (restrictedRegions != null && !restrictedRegions.trim().isEmpty()) {
            if (!RegionUtils.canShipToRegion(region, restrictedRegions)) {
                return false;
            }
        }

        if ("活体".equals(product.getTradeMode())) {
            if (RegionUtils.isRestrictedRegion(region)) {
                return false;
            }
        }

        return true;
    }

    @Override
    public List<String> getRestrictedRegions(Integer productId) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new BusinessException("商品不存在");
        }

        String restrictedRegions = product.getRestrictedRegions();
        if (restrictedRegions == null || restrictedRegions.trim().isEmpty()) {
            return List.of();
        }

        return Arrays.stream(restrictedRegions.split(","))
                .map(String::trim)
                .collect(Collectors.toList());
    }
}
