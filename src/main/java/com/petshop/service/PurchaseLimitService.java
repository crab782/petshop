package com.petshop.service;

import com.petshop.entity.ProductOrder;

import java.util.List;

public interface PurchaseLimitService {

    /**
     * 检查用户购买数量是否超过限购
     * @param userId 用户 ID
     * @param productId 商品 ID
     * @param quantity 购买数量
     * @param purchaseLimit 限购数量
     * @return 校验结果
     */
    boolean checkPurchaseLimit(Integer userId, Integer productId, int quantity, Integer purchaseLimit);

    /**
     * 获取用户已购买某商品的数量
     * @param userId 用户 ID
     * @param productId 商品 ID
     * @return 已购买数量
     */
    int getUserPurchasedQuantity(Integer userId, Integer productId);

    /**
     * 获取用户已购买某商品的订单列表
     * @param userId 用户 ID
     * @param productId 商品 ID
     * @return 订单列表
     */
    List<ProductOrder> getUserProductOrders(Integer userId, Integer productId);

    /**
     * 验证限购并返回可购买的最大数量
     * @param userId 用户 ID
     * @param productId 商品 ID
     * @param purchaseLimit 限购数量
     * @return 可购买的最大数量
     */
    int getAvailableQuantity(Integer userId, Integer productId, Integer purchaseLimit);

    /**
     * 检查区域限售
     * @param productId 商品 ID
     * @param region 用户地区
     * @return 是否支持配送
     */
    boolean checkRegionRestriction(Integer productId, String region);

    /**
     * 获取不支持配送的地区列表
     * @param productId 商品 ID
     * @return 不支持配送的地区列表
     */
    List<String> getRestrictedRegions(Integer productId);
}
