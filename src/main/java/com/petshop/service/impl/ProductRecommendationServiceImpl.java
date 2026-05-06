package com.petshop.service.impl;

import com.petshop.entity.Product;
import com.petshop.entity.ProductRecommendation;
import com.petshop.service.impl.ProductRecommendationServiceImpl;


import com.petshop.service.ProductRecommendationService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ProductRecommendationServiceImpl implements ProductRecommendationService {

    @Override
    public List<ProductRecommendation> getAllScenarios() {
        return List.of();
    }

    @Override
    public List<Product> getRecommendedProductsByScenario(String scenario) {
        return List.of();
    }

    @Override
    public ProductRecommendation getRecommendationByScenario(String scenario) {
        return null;
    }

    @Override
    public List<ProductRecommendation> getEnabledScenarios() {
        return List.of();
    }

    @Override
    public List<Product> triggerRecommendation(Integer userId, Integer productId, String action) {
        return List.of();
    }

    @Override
    public List<Product> getCombinationRecommendations(Integer productId) {
        return List.of();
    }

    @Override
    public List<Product> getSimilarProducts(Integer productId) {
        return List.of();
    }

    @Override
    public List<Product> getPersonalizedRecommendations(Integer userId) {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> getSpecialOfferRecommendations() {
        return List.of();
    }
}
