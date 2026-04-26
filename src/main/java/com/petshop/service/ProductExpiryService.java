package com.petshop.service;

import com.petshop.entity.Product;

import java.time.LocalDate;
import java.util.List;

public interface ProductExpiryService {

    /**
     * 检查并更新商品的临期状态
     * @param product 商品
     * @param expiryDate 过期日期
     * @return 是否临期
     */
    boolean checkAndUpdateNearExpiry(Product product, LocalDate expiryDate);

    /**
     * 获取临期商品列表（保质期<180 天）
     * @param merchantId 商家 ID
     * @return 临期商品列表
     */
    List<Product> getNearExpiryProducts(Integer merchantId);

    /**
     * 获取所有临期商品
     * @return 临期商品列表
     */
    List<Product> getAllNearExpiryProducts();

    /**
     * 检查商品是否已过期
     * @param productId 商品 ID
     * @return 是否已过期
     */
    boolean isExpired(Integer productId);

    /**
     * 获取即将过期的商品（指定天数内）
     * @param days 天数
     * @return 即将过期的商品列表
     */
    List<Product> getExpiringSoonProducts(int days);

    /**
     * 自动更新所有商品的临期状态
     */
    void batchUpdateNearExpiryStatus();
}
