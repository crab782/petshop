package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Product;
import com.petshop.entity.ProductRecommendation;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.ProductRecommendationMapper;
import com.petshop.service.ProductRecommendationService;
import org.springframework.stereotype.Service;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductRecommendationServiceImpl implements ProductRecommendationService {

    @Resource
    private ProductRecommendationMapper productRecommendationMapper;

    @Resource
    private ProductMapper productMapper;

    private static final Map<String, List<String>> SCENARIO_KEYWORDS = new HashMap<>();
    static {
        SCENARIO_KEYWORDS.put("接猫必备包", Arrays.asList("猫粮", "猫砂", "猫砂盆", "猫碗", "猫窝", "航空箱"));
        SCENARIO_KEYWORDS.put("疫苗套餐", Arrays.asList("疫苗", "免疫", "抗体"));
        SCENARIO_KEYWORDS.put("新手养宠", Arrays.asList("基础", "新手", "必备", "套餐"));
        SCENARIO_KEYWORDS.put("换季护理", Arrays.asList("换季", "护理", "保暖", "降温"));
        SCENARIO_KEYWORDS.put("宠物洗护", Arrays.asList("洗澡", "洗护", "香波", "沐浴露"));
        SCENARIO_KEYWORDS.put("主粮推荐", Arrays.asList("主粮", "猫粮", "狗粮", "天然粮"));
    }

    @Override
    public List<ProductRecommendation> getAllScenarios() {
        return productRecommendationMapper.selectList(
            new LambdaQueryWrapper<ProductRecommendation>()
                .orderByAsc(ProductRecommendation::getCreatedAt)
        );
    }

    @Override
    public List<Product> getRecommendedProductsByScenario(String scenario) {
        ProductRecommendation recommendation = productRecommendationMapper.selectOne(
            new LambdaQueryWrapper<ProductRecommendation>()
                .eq(ProductRecommendation::getScenario, scenario)
                .eq(ProductRecommendation::getEnabled, true)
        );

        if (recommendation == null || recommendation.getProductIds() == null) {
            return getProductsByKeywords(scenario);
        }

        List<Integer> productIds = Arrays.stream(recommendation.getProductIds().split(","))
                .map(String::trim)
                .map(Integer::parseInt)
                .collect(Collectors.toList());

        if (productIds.isEmpty()) {
            return List.of();
        }

        return productMapper.selectBatchIds(productIds);
    }

    @Override
    public ProductRecommendation getRecommendationByScenario(String scenario) {
        return productRecommendationMapper.selectOne(
            new LambdaQueryWrapper<ProductRecommendation>()
                .eq(ProductRecommendation::getScenario, scenario)
        );
    }

    @Override
    public List<ProductRecommendation> getEnabledScenarios() {
        return productRecommendationMapper.selectList(
            new LambdaQueryWrapper<ProductRecommendation>()
                .eq(ProductRecommendation::getEnabled, true)
                .orderByAsc(ProductRecommendation::getCreatedAt)
        );
    }

    @Override
    public List<Product> triggerRecommendation(Integer userId, Integer productId, String action) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            return List.of();
        }

        if ("view".equals(action)) {
            return getSimilarProducts(productId);
        } else if ("cart".equals(action)) {
            return getCombinationRecommendations(productId);
        } else if ("purchase".equals(action)) {
            return getPersonalizedRecommendations(userId);
        }

        return List.of();
    }

    @Override
    public List<Product> getCombinationRecommendations(Integer productId) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            return List.of();
        }

        List<String> combinationKeywords = getCombinationKeywords(product.getCategory());
        if (combinationKeywords.isEmpty()) {
            return List.of();
        }

        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.ne(Product::getId, productId)
               .eq(Product::getStatus, "enabled");
        
        for (String keyword : combinationKeywords) {
            wrapper.or(w -> w.like(Product::getName, keyword)
                            .or().like(Product::getDescription, keyword));
        }

        return productMapper.selectList(wrapper.last("LIMIT 10"));
    }

    @Override
    public List<Product> getSimilarProducts(Integer productId) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            return List.of();
        }

        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.ne(Product::getId, productId)
               .eq(Product::getStatus, "enabled");

        if (product.getCategoryId() != null) {
            wrapper.eq(Product::getCategoryId, product.getCategoryId());
        }

        if (product.getPetType() != null) {
            wrapper.eq(Product::getPetType, product.getPetType());
        }

        if (product.getPrice() != null) {
            double minPrice = product.getPrice().doubleValue() * 0.8;
            double maxPrice = product.getPrice().doubleValue() * 1.2;
            wrapper.between(Product::getPrice, BigDecimal.valueOf(minPrice), BigDecimal.valueOf(maxPrice));
        }

        return productMapper.selectList(wrapper.last("LIMIT 10"));
    }

    @Override
    public List<Product> getPersonalizedRecommendations(Integer userId) {
        List<Product> allProducts = productMapper.selectList(
            new LambdaQueryWrapper<Product>()
                .eq(Product::getStatus, "enabled")
                .orderByDesc(Product::getCreatedAt)
                .last("LIMIT 20")
        );

        Collections.shuffle(allProducts);
        return allProducts.stream().limit(10).collect(Collectors.toList());
    }

    @Override
    public List<Map<String, Object>> getSpecialOfferRecommendations() {
        List<Product> nearExpiryProducts = productMapper.selectList(
            new LambdaQueryWrapper<Product>()
                .eq(Product::getIsNearExpiry, true)
                .eq(Product::getStatus, "enabled")
                .isNotNull(Product::getExpiryDate)
        );

        List<Map<String, Object>> result = new ArrayList<>();
        for (Product product : nearExpiryProducts) {
            Map<String, Object> item = new HashMap<>();
            item.put("product", product);
            item.put("discount", "8.5 折");
            item.put("reason", "临期特惠");
            result.add(item);
        }

        return result.stream().limit(10).collect(Collectors.toList());
    }

    private List<Product> getProductsByKeywords(String scenario) {
        List<String> keywords = SCENARIO_KEYWORDS.get(scenario);
        if (keywords == null || keywords.isEmpty()) {
            return List.of();
        }

        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Product::getStatus, "enabled");

        for (String keyword : keywords) {
            wrapper.or(w -> w.like(Product::getName, keyword)
                            .or().like(Product::getDescription, keyword)
                            .or().like(Product::getCategory, keyword));
        }

        return productMapper.selectList(wrapper.last("LIMIT 20"));
    }

    private List<String> getCombinationKeywords(String category) {
        if (category == null) {
            return List.of();
        }

        if (category.contains("主粮")) {
            return Arrays.asList("零食", "营养品", "食盆");
        } else if (category.contains("零食")) {
            return Arrays.asList("主粮", "营养品");
        } else if (category.contains("用品")) {
            return Arrays.asList("清洁", "护理");
        }

        return List.of();
    }
}
