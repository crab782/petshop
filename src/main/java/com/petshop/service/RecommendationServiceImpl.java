package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.RecommendationRequest;
import com.petshop.dto.RecommendationResult;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.orderhub.entity.OrderItem;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationServiceImpl implements RecommendationService {

    private static final Logger logger = LoggerFactory.getLogger(RecommendationServiceImpl.class);

    @Autowired
    private RecommendationLogMapper recommendationLogMapper;

    @Autowired
    private RecommendationAlgorithmMapper algorithmMapper;

    @Autowired
    private PetNutritionRequirementMapper nutritionRequirementMapper;

    @Autowired
    private PetMapper petMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private OrderItemMapper orderItemMapper;

    @Autowired
    private UserBehaviorLogMapper userBehaviorLogMapper;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public List<RecommendationResult> recommendPrescriptionFood(Long petId) {
        RecommendationRequest request = new RecommendationRequest();
        request.setPetId(petId);
        request.setLimit(10);
        return recommendPrescriptionFood(request);
    }

    @Override
    public List<RecommendationResult> recommendPrescriptionFood(RecommendationRequest request) {
        if (request.getPetId() == null) {
            throw new IllegalArgumentException("宠物ID不能为空");
        }

        Pet pet = petMapper.selectById(request.getPetId());
        if (pet == null) {
            throw new IllegalArgumentException("宠物不存在");
        }

        List<PetNutritionRequirement> requirements = findNutritionRequirements(pet);
        if (requirements.isEmpty()) {
            logger.warn("未找到宠物 {} 的营养需求配置", request.getPetId());
            return Collections.emptyList();
        }

        List<Product> prescriptionFoods = findPrescriptionFoods(pet, requirements);
        
        List<RecommendationResult> results = new ArrayList<>();
        int position = 1;

        for (Product product : prescriptionFoods) {
            if (request.getLimit() != null && position > request.getLimit()) {
                break;
            }

            RecommendationResult result = buildRecommendationResult(product, "prescription_food", position);
            result.setNutritionMatch(calculateNutritionMatch(product, requirements));
            result.setMatchPercentage(calculateOverallMatch(result.getNutritionMatch()));
            
            if (result.getNutritionMatch() != null && result.getNutritionMatch().getOverallMatch() != null) {
                result.setRecommendationScore(result.getNutritionMatch().getOverallMatch());
            }

            results.add(result);
            position++;

            saveRecommendationLog(request, product, result, "prescription_food");
        }

        return results;
    }

    @Override
    public List<RecommendationResult> recommendByCollaborativeFiltering(Long userId) {
        RecommendationRequest request = new RecommendationRequest();
        request.setUserId(userId);
        request.setLimit(10);
        return recommendByCollaborativeFiltering(request);
    }

    @Override
    public List<RecommendationResult> recommendByCollaborativeFiltering(RecommendationRequest request) {
        if (request.getUserId() == null) {
            throw new IllegalArgumentException("用户ID不能为空");
        }

        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(90);

        List<Map<String, Object>> userPurchases = recommendationLogMapper.findUserPurchasedProducts(
                request.getUserId(), startTime, endTime);

        if (userPurchases.isEmpty()) {
            logger.info("用户 {} 无购买记录，尝试使用点击记录", request.getUserId());
            userPurchases = recommendationLogMapper.findUserClickedProducts(
                    request.getUserId(), startTime, endTime);
        }

        if (userPurchases.isEmpty()) {
            return getPopularProductRecommendations(request);
        }

        List<Long> userProductIds = userPurchases.stream()
                .map(m -> ((Number) m.get("product_id")).longValue())
                .collect(Collectors.toList());

        List<Long> similarUserIds = findSimilarUsers(request.getUserId(), userProductIds, startTime, endTime);

        List<RecommendationResult> results = new ArrayList<>();
        Set<Long> recommendedProductIds = new HashSet<>(userProductIds);
        int position = 1;

        for (Long similarUserId : similarUserIds) {
            List<Map<String, Object>> similarUserPurchases = recommendationLogMapper.findUserPurchasedProducts(
                    similarUserId, startTime, endTime);

            for (Map<String, Object> purchase : similarUserPurchases) {
                if (request.getLimit() != null && results.size() >= request.getLimit()) {
                    break;
                }

                Long productId = ((Number) purchase.get("product_id")).longValue();
                if (recommendedProductIds.contains(productId)) {
                    continue;
                }

                Product product = productMapper.selectById(productId);
                if (product == null || !"enabled".equals(product.getStatus())) {
                    continue;
                }

                RecommendationResult result = buildRecommendationResult(product, "collaborative_filtering", position);
                result.setRecommendationReason("相似用户购买");
                
                Long purchaseCount = ((Number) purchase.get("purchase_count")).longValue();
                BigDecimal score = BigDecimal.valueOf(Math.min(purchaseCount * 0.1, 1.0));
                result.setRecommendationScore(score);

                results.add(result);
                recommendedProductIds.add(productId);
                position++;

                saveRecommendationLog(request, product, result, "collaborative_filtering");
            }
        }

        return results;
    }

    @Override
    public List<RecommendationResult> recommendByContent(Long petId) {
        RecommendationRequest request = new RecommendationRequest();
        request.setPetId(petId);
        request.setLimit(10);
        return recommendByContent(request);
    }

    @Override
    public List<RecommendationResult> recommendByContent(RecommendationRequest request) {
        if (request.getPetId() == null) {
            throw new IllegalArgumentException("宠物ID不能为空");
        }

        Pet pet = petMapper.selectById(request.getPetId());
        if (pet == null) {
            throw new IllegalArgumentException("宠物不存在");
        }

        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Product::getStatus, "enabled");
        
        if (pet.getPetType() != null) {
            wrapper.eq(Product::getPetType, pet.getPetType());
        }
        
        if (pet.getCategoryId() != null) {
            wrapper.eq(Product::getCategoryId, pet.getCategoryId());
        }

        wrapper.orderByDesc(Product::getCreatedAt);
        
        List<Product> products = productMapper.selectList(wrapper);

        List<RecommendationResult> results = new ArrayList<>();
        int position = 1;

        for (Product product : products) {
            if (request.getLimit() != null && position > request.getLimit()) {
                break;
            }

            RecommendationResult result = buildRecommendationResult(product, "content_based", position);
            
            BigDecimal score = calculateContentScore(pet, product);
            result.setRecommendationScore(score);
            result.setRecommendationReason(buildContentRecommendationReason(pet, product));

            results.add(result);
            position++;

            saveRecommendationLog(request, product, result, "content_based");
        }

        return results;
    }

    @Override
    public List<RecommendationResult> getHybridRecommendations(RecommendationRequest request) {
        List<RecommendationResult> allResults = new ArrayList<>();
        Map<Long, RecommendationResult> resultMap = new HashMap<>();

        try {
            List<RecommendationResult> prescriptionResults = recommendPrescriptionFood(request);
            mergeResults(resultMap, prescriptionResults, new BigDecimal("0.4"));
        } catch (Exception e) {
            logger.warn("处方粮推荐失败: {}", e.getMessage());
        }

        try {
            List<RecommendationResult> collaborativeResults = recommendByCollaborativeFiltering(request);
            mergeResults(resultMap, collaborativeResults, new BigDecimal("0.35"));
        } catch (Exception e) {
            logger.warn("协同过滤推荐失败: {}", e.getMessage());
        }

        try {
            List<RecommendationResult> contentResults = recommendByContent(request);
            mergeResults(resultMap, contentResults, new BigDecimal("0.25"));
        } catch (Exception e) {
            logger.warn("基于内容推荐失败: {}", e.getMessage());
        }

        allResults = new ArrayList<>(resultMap.values());
        allResults.sort((a, b) -> b.getRecommendationScore().compareTo(a.getRecommendationScore()));

        if (request.getLimit() != null && allResults.size() > request.getLimit()) {
            allResults = allResults.subList(0, request.getLimit());
        }

        for (int i = 0; i < allResults.size(); i++) {
            allResults.get(i).setPosition(i + 1);
            allResults.get(i).setAlgorithmType("hybrid");
        }

        return allResults;
    }

    @Override
    public boolean trackRecommendationEffect(Long logId, boolean clicked, boolean purchased) {
        return trackRecommendationEffect(logId, clicked, purchased, null);
    }

    @Override
    public boolean trackRecommendationEffect(Long logId, boolean clicked, boolean purchased, Long orderId) {
        RecommendationLog log = recommendationLogMapper.selectById(logId);
        if (log == null) {
            logger.warn("推荐记录不存在: {}", logId);
            return false;
        }

        if (clicked) {
            log.setClicked(true);
            log.setClickTime(LocalDateTime.now());
        }

        if (purchased) {
            log.setPurchased(true);
            log.setPurchaseTime(LocalDateTime.now());
            if (orderId != null) {
                log.setOrderId(orderId);
            }
        }

        int updated = recommendationLogMapper.updateById(log);
        return updated > 0;
    }

    @Override
    public Map<String, Object> getRecommendationStatistics(Long userId) {
        Map<String, Object> stats = new HashMap<>();

        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(30);

        LambdaQueryWrapper<RecommendationLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RecommendationLog::getUserId, userId);
        wrapper.between(RecommendationLog::getCreatedAt, startTime, endTime);

        Long totalRecommendations = recommendationLogMapper.selectCount(wrapper);
        stats.put("totalRecommendations", totalRecommendations);

        wrapper.eq(RecommendationLog::getClicked, true);
        Long clickedCount = recommendationLogMapper.selectCount(wrapper);
        stats.put("clickedCount", clickedCount);

        wrapper.clear();
        wrapper.eq(RecommendationLog::getUserId, userId);
        wrapper.between(RecommendationLog::getCreatedAt, startTime, endTime);
        wrapper.eq(RecommendationLog::getPurchased, true);
        Long purchasedCount = recommendationLogMapper.selectCount(wrapper);
        stats.put("purchasedCount", purchasedCount);

        if (totalRecommendations > 0) {
            BigDecimal clickRate = BigDecimal.valueOf(clickedCount)
                    .divide(BigDecimal.valueOf(totalRecommendations), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            stats.put("clickRate", clickRate);

            BigDecimal purchaseRate = BigDecimal.valueOf(purchasedCount)
                    .divide(BigDecimal.valueOf(totalRecommendations), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            stats.put("purchaseRate", purchaseRate);
        }

        return stats;
    }

    @Override
    public Map<String, Object> getAlgorithmPerformanceStats(String algorithmType) {
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(30);

        List<Map<String, Object>> stats = recommendationLogMapper.getAlgorithmEffectStats(startTime, endTime);

        Map<String, Object> result = new HashMap<>();
        result.put("period", "30天");
        result.put("algorithmStats", stats);

        return result;
    }

    private List<PetNutritionRequirement> findNutritionRequirements(Pet pet) {
        List<PetNutritionRequirement> requirements = new ArrayList<>();

        if (pet.getHealthCondition() != null && !pet.getHealthCondition().isEmpty()) {
            requirements = nutritionRequirementMapper.findByHealthCondition(
                    pet.getPetType(), 
                    pet.getBreed(), 
                    pet.getHealthCondition());
        }

        if (requirements.isEmpty() && pet.getBreed() != null && !pet.getBreed().isEmpty()) {
            requirements = nutritionRequirementMapper.findByPetTypeAndBreed(
                    pet.getPetType(), pet.getBreed());
        }

        if (requirements.isEmpty()) {
            requirements = nutritionRequirementMapper.findByPetType(pet.getPetType());
        }

        return requirements;
    }

    private List<Product> findPrescriptionFoods(Pet pet, List<PetNutritionRequirement> requirements) {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Product::getStatus, "enabled");
        wrapper.eq(Product::getPrescriptionRequired, true);

        if (pet.getPetType() != null) {
            wrapper.eq(Product::getPetType, pet.getPetType());
        }

        wrapper.orderByDesc(Product::getCreatedAt);

        return productMapper.selectList(wrapper);
    }

    private RecommendationResult buildRecommendationResult(Product product, String algorithmType, int position) {
        return RecommendationResult.builder()
                .productId(product.getId().longValue())
                .productName(product.getName())
                .productImage(product.getImage())
                .price(product.getPrice())
                .category(product.getCategory())
                .description(product.getDescription())
                .algorithmType(algorithmType)
                .position(position)
                .build();
    }

    private RecommendationResult.NutritionMatchInfo calculateNutritionMatch(Product product, List<PetNutritionRequirement> requirements) {
        if (requirements.isEmpty()) {
            return null;
        }

        PetNutritionRequirement req = requirements.get(0);
        RecommendationResult.NutritionMatchInfo matchInfo = RecommendationResult.NutritionMatchInfo.builder()
                .matchedRequirements(new ArrayList<>())
                .warnings(new ArrayList<>())
                .build();

        BigDecimal proteinMatch = calculateMatchScore(BigDecimal.ZERO, req.getProteinMin(), req.getProteinMax());
        matchInfo.setProteinMatch(proteinMatch);

        BigDecimal fatMatch = calculateMatchScore(BigDecimal.ZERO, req.getFatMin(), req.getFatMax());
        matchInfo.setFatMatch(fatMatch);

        BigDecimal fiberMatch = calculateMatchScore(BigDecimal.ZERO, req.getFiberMin(), req.getFiberMax());
        matchInfo.setFiberMatch(fiberMatch);

        BigDecimal overallMatch = proteinMatch.add(fatMatch).add(fiberMatch)
                .divide(BigDecimal.valueOf(3), 4, RoundingMode.HALF_UP);
        matchInfo.setOverallMatch(overallMatch);

        if (req.getSpecialRequirements() != null) {
            matchInfo.getMatchedRequirements().add(req.getSpecialRequirements());
        }

        if (req.getAvoidIngredients() != null) {
            matchInfo.getWarnings().add("需避免成分: " + req.getAvoidIngredients());
        }

        return matchInfo;
    }

    private BigDecimal calculateMatchScore(BigDecimal actual, BigDecimal min, BigDecimal max) {
        if (min == null && max == null) {
            return BigDecimal.ONE;
        }

        if (actual.compareTo(BigDecimal.ZERO) == 0) {
            return new BigDecimal("0.5");
        }

        if (min != null && max != null) {
            if (actual.compareTo(min) >= 0 && actual.compareTo(max) <= 0) {
                return BigDecimal.ONE;
            }
        } else if (min != null && actual.compareTo(min) >= 0) {
            return BigDecimal.ONE;
        } else if (max != null && actual.compareTo(max) <= 0) {
            return BigDecimal.ONE;
        }

        return new BigDecimal("0.5");
    }

    private Double calculateOverallMatch(RecommendationResult.NutritionMatchInfo matchInfo) {
        if (matchInfo == null || matchInfo.getOverallMatch() == null) {
            return 0.0;
        }
        return matchInfo.getOverallMatch().multiply(BigDecimal.valueOf(100)).doubleValue();
    }

    private List<Long> findSimilarUsers(Long userId, List<Long> productIds, LocalDateTime startTime, LocalDateTime endTime) {
        if (productIds.isEmpty()) {
            return Collections.emptyList();
        }

        LambdaQueryWrapper<OrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(OrderItem::getItemId, productIds);
        wrapper.select(OrderItem::getOrderId);
        
        List<OrderItem> orderItems = orderItemMapper.selectList(wrapper);
        
        Set<Long> similarOrderIds = orderItems.stream()
                .map(item -> item.getOrderId().longValue())
                .collect(Collectors.toSet());

        if (similarOrderIds.isEmpty()) {
            return Collections.emptyList();
        }

        return Collections.emptyList();
    }

    private List<RecommendationResult> getPopularProductRecommendations(RecommendationRequest request) {
        LocalDateTime endTime = LocalDateTime.now();
        LocalDateTime startTime = endTime.minusDays(7);

        List<Map<String, Object>> popularProducts = recommendationLogMapper.findPopularProducts(
                startTime, endTime, request.getLimit() != null ? request.getLimit() : 10);

        List<RecommendationResult> results = new ArrayList<>();
        int position = 1;

        for (Map<String, Object> productData : popularProducts) {
            Long productId = ((Number) productData.get("product_id")).longValue();
            Product product = productMapper.selectById(productId);

            if (product != null && "enabled".equals(product.getStatus())) {
                RecommendationResult result = buildRecommendationResult(product, "popular", position);
                result.setRecommendationReason("热门商品");
                results.add(result);
                position++;

                saveRecommendationLog(request, product, result, "popular");
            }
        }

        return results;
    }

    private BigDecimal calculateContentScore(Pet pet, Product product) {
        BigDecimal score = new BigDecimal("0.5");

        if (pet.getPetType() != null && pet.getPetType().equals(product.getPetType())) {
            score = score.add(new BigDecimal("0.2"));
        }

        if (pet.getCategoryId() != null && pet.getCategoryId().equals(product.getCategoryId())) {
            score = score.add(new BigDecimal("0.15"));
        }

        if (pet.getBreed() != null && pet.getBreed().equals(product.getPetBreed())) {
            score = score.add(new BigDecimal("0.15"));
        }

        return score.min(BigDecimal.ONE);
    }

    private String buildContentRecommendationReason(Pet pet, Product product) {
        StringBuilder reason = new StringBuilder();

        if (pet.getPetType() != null && pet.getPetType().equals(product.getPetType())) {
            reason.append("适合您的").append(pet.getPetType());
        }

        if (pet.getBreed() != null && pet.getBreed().equals(product.getPetBreed())) {
            if (reason.length() > 0) {
                reason.append("，");
            }
            reason.append("专为").append(pet.getBreed()).append("设计");
        }

        if (reason.length() == 0) {
            reason.append("根据宠物特征推荐");
        }

        return reason.toString();
    }

    private void mergeResults(Map<Long, RecommendationResult> resultMap, 
                              List<RecommendationResult> newResults, 
                              BigDecimal weight) {
        for (RecommendationResult result : newResults) {
            Long productId = result.getProductId();
            
            if (resultMap.containsKey(productId)) {
                RecommendationResult existing = resultMap.get(productId);
                BigDecimal newScore = existing.getRecommendationScore()
                        .add(result.getRecommendationScore().multiply(weight));
                existing.setRecommendationScore(newScore);
            } else {
                BigDecimal weightedScore = result.getRecommendationScore().multiply(weight);
                result.setRecommendationScore(weightedScore);
                resultMap.put(productId, result);
            }
        }
    }

    private void saveRecommendationLog(RecommendationRequest request, Product product, 
                                       RecommendationResult result, String algorithmType) {
        try {
            RecommendationLog log = new RecommendationLog();
            log.setUserId(request.getUserId());
            log.setPetId(request.getPetId());
            log.setAlgorithmType(algorithmType);
            log.setProductId(product.getId().longValue());
            log.setProductName(product.getName());
            log.setProductCategory(product.getCategory());
            log.setRecommendationScore(result.getRecommendationScore());
            log.setRecommendationReason(result.getRecommendationReason());
            log.setPosition(result.getPosition());
            log.setClicked(false);
            log.setPurchased(false);
            log.setSessionId(request.getSessionId());
            log.setDeviceType(request.getDeviceType());
            log.setPageUrl(request.getPageUrl());
            log.setCreatedAt(LocalDateTime.now());

            recommendationLogMapper.insert(log);
        } catch (Exception e) {
            logger.error("保存推荐日志失败: {}", e.getMessage());
        }
    }
}
