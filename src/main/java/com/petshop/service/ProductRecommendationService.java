package com.petshop.service;

import com.petshop.entity.Product;
import com.petshop.entity.ProductRecommendation;

import java.util.List;
import java.util.Map;

public interface ProductRecommendationService {

    /**
     * 获取推荐场景列表
     * @return 推荐场景列表
     */
    List<ProductRecommendation> getAllScenarios();

    /**
     * 根据场景获取推荐商品
     * @param scenario 场景名称
     * @return 推荐商品列表
     */
    List<Product> getRecommendedProductsByScenario(String scenario);

    /**
     * 根据场景获取推荐配置
     * @param scenario 场景名称
     * @return 推荐配置
     */
    ProductRecommendation getRecommendationByScenario(String scenario);

    /**
     * 获取所有启用的推荐场景
     * @return 推荐场景列表
     */
    List<ProductRecommendation> getEnabledScenarios();

    /**
     * 触发推荐（根据用户行为）
     * @param userId 用户 ID
     * @param productId 商品 ID
     * @param action 用户行为（view, cart, purchase）
     * @return 推荐商品列表
     */
    List<Product> triggerRecommendation(Integer userId, Integer productId, String action);

    /**
     * 获取热门搭配推荐
     * @param productId 商品 ID
     * @return 搭配推荐商品列表
     */
    List<Product> getCombinationRecommendations(Integer productId);

    /**
     * 获取相似商品推荐
     * @param productId 商品 ID
     * @return 相似商品列表
     */
    List<Product> getSimilarProducts(Integer productId);

    /**
     * 获取基于用户历史的个性化推荐
     * @param userId 用户 ID
     * @return 推荐商品列表
     */
    List<Product> getPersonalizedRecommendations(Integer userId);

    /**
     * 获取特价推荐商品
     * @return 特价推荐商品列表
     */
    List<Map<String, Object>> getSpecialOfferRecommendations();
}
