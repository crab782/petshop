package com.petshop.service.analytics.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.analytics.RecommendationResult;
import com.petshop.entity.analytics.RecommendationStrategy;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.analytics.RecommendationResultMapper;
import com.petshop.mapper.analytics.RecommendationStrategyMapper;
import com.petshop.service.analytics.AnalyticsEventService;
import com.petshop.service.analytics.RecommendationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * 智能推荐 Service 实现类
 *
 * @author Petshop
 * @since 2026-04-27
 */
@Slf4j
@Service
public class RecommendationServiceImpl implements RecommendationService {

    @Autowired
    private RecommendationStrategyMapper strategyMapper;

    @Autowired
    private RecommendationResultMapper resultMapper;

    @Autowired
    private AnalyticsEventService analyticsEventService;

    @Autowired
    private ObjectMapper objectMapper;

    private static final Map<Integer, List<RecommendationResult>> USER_RECOMMENDATION_CACHE = new ConcurrentHashMap<>();

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RecommendationStrategy createStrategy(String strategyName, String strategyCode, String strategyType,
                                                  String algorithmType, String description, String configJson,
                                                  BigDecimal weight, Integer priority, Integer createdBy) {
        try {
            log.info("创建推荐策略，strategyName: {}, strategyCode: {}", strategyName, strategyCode);

            RecommendationStrategy existingStrategy = strategyMapper.selectByStrategyCode(strategyCode);
            if (existingStrategy != null) {
                throw new BusinessException("策略代码已存在：" + strategyCode);
            }

            RecommendationStrategy strategy = new RecommendationStrategy();
            strategy.setStrategyName(strategyName);
            strategy.setStrategyCode(strategyCode);
            strategy.setStrategyType(strategyType);
            strategy.setAlgorithmType(algorithmType);
            strategy.setDescription(description);
            strategy.setConfigJson(configJson);
            strategy.setWeight(weight != null ? weight : BigDecimal.ONE);
            strategy.setPriority(priority != null ? priority : 0);
            strategy.setStatus("active");
            strategy.setIsDefault(false);
            strategy.setMaxRecommendCount(10);
            strategy.setCreatedBy(createdBy);
            strategy.setCreatedAt(LocalDateTime.now());
            strategy.setUpdatedAt(LocalDateTime.now());

            strategyMapper.insert(strategy);
            log.info("推荐策略创建成功，ID: {}", strategy.getId());

            return strategy;
        } catch (Exception e) {
            log.error("创建推荐策略失败", e);
            throw new BusinessException("创建推荐策略失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateStrategy(Integer id, String strategyName, String description,
                                   String configJson, BigDecimal weight, Integer priority) {
        try {
            log.info("更新推荐策略，ID: {}", id);

            RecommendationStrategy strategy = strategyMapper.selectById(id);
            if (strategy == null) {
                throw new BusinessException("策略不存在");
            }

            if (StrUtil.isNotBlank(strategyName)) {
                strategy.setStrategyName(strategyName);
            }
            if (description != null) {
                strategy.setDescription(description);
            }
            if (configJson != null) {
                strategy.setConfigJson(configJson);
            }
            if (weight != null) {
                strategy.setWeight(weight);
            }
            if (priority != null) {
                strategy.setPriority(priority);
            }
            strategy.setUpdatedAt(LocalDateTime.now());

            int result = strategyMapper.updateById(strategy);
            log.info("推荐策略更新成功");

            return result > 0;
        } catch (Exception e) {
            log.error("更新推荐策略失败", e);
            throw new BusinessException("更新推荐策略失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteStrategy(Integer id) {
        try {
            log.info("删除推荐策略，ID: {}", id);

            int result = strategyMapper.deleteById(id);
            log.info("推荐策略删除成功");

            return result > 0;
        } catch (Exception e) {
            log.error("删除推荐策略失败", e);
            throw new BusinessException("删除推荐策略失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean toggleStrategy(Integer id, boolean enabled) {
        try {
            log.info("切换推荐策略状态，ID: {}, enabled: {}", id, enabled);

            RecommendationStrategy strategy = strategyMapper.selectById(id);
            if (strategy == null) {
                throw new BusinessException("策略不存在");
            }

            strategy.setStatus(enabled ? "active" : "disabled");
            strategy.setUpdatedAt(LocalDateTime.now());

            int result = strategyMapper.updateById(strategy);
            log.info("推荐策略状态切换成功");

            return result > 0;
        } catch (Exception e) {
            log.error("切换推荐策略状态失败", e);
            throw new BusinessException("切换推荐策略状态失败：" + e.getMessage());
        }
    }

    @Override
    public List<RecommendationStrategy> getActiveStrategies() {
        return strategyMapper.selectActiveStrategies();
    }

    @Override
    public RecommendationStrategy getByStrategyCode(String strategyCode) {
        return strategyMapper.selectByStrategyCode(strategyCode);
    }

    @Override
    public List<RecommendationStrategy> getByApplyScene(String applyScene) {
        return strategyMapper.selectByApplyScene(applyScene);
    }

    @Override
    public List<RecommendationStrategy> getByStrategyType(String strategyType) {
        return strategyMapper.selectByStrategyType(strategyType);
    }

    @Override
    public RecommendationStrategy getDefaultStrategy() {
        return strategyMapper.selectDefaultStrategy();
    }

    @Override
    public Page<RecommendationStrategy> getStrategiesPage(Page<RecommendationStrategy> page, String strategyName,
                                                           String strategyType, String status) {
        log.info("分页查询推荐策略列表，page: {}", page.getCurrent());

        LambdaQueryWrapper<RecommendationStrategy> wrapper = new LambdaQueryWrapper<>();
        wrapper.like(StrUtil.isNotBlank(strategyName), RecommendationStrategy::getStrategyName, strategyName)
                .eq(StrUtil.isNotBlank(strategyType), RecommendationStrategy::getStrategyType, strategyType)
                .eq(StrUtil.isNotBlank(status), RecommendationStrategy::getStatus, status)
                .orderByDesc(RecommendationStrategy::getPriority)
                .orderByDesc(RecommendationStrategy::getCreatedAt);

        return strategyMapper.selectPage(page, wrapper);
    }

    @Override
    public List<RecommendationResult> collaborativeFilteringRecommend(Integer userId, Integer limit) {
        log.info("协同过滤推荐，userId: {}, limit: {}", userId, limit);

        // TODO: 实现协同过滤算法
        // 1. 找到与当前用户行为相似的其他用户
        // 2. 推荐这些相似用户喜欢但当前用户未接触的项

        List<RecommendationResult> results = new ArrayList<>();
        
        // 示例：基于用户浏览历史推荐
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();
        List<Map<String, Object>> topProducts = analyticsEventService.topViewedProducts(startTime, endTime, limit);

        int rank = 1;
        for (Map<String, Object> product : topProducts) {
            RecommendationResult result = new RecommendationResult();
            result.setUserId(userId);
            result.setRecommendType("product");
            result.setRecommendItemId((Integer) product.get("product_id"));
            result.setRecommendItemType("product");
            result.setScore(new BigDecimal(product.get("view_count").toString()));
            result.setRankPosition(rank++);
            result.setReason("热门商品推荐");
            result.setIsExposed(false);
            result.setIsClicked(false);
            result.setIsConverted(false);
            result.setCreatedAt(LocalDateTime.now());
            result.setUpdatedAt(LocalDateTime.now());
            
            results.add(result);
        }

        return results;
    }

    @Override
    public List<RecommendationResult> contentBasedRecommend(Integer userId, String itemType, Integer limit) {
        log.info("内容推荐，userId: {}, itemType: {}, limit: {}", userId, itemType, limit);

        // TODO: 实现基于内容的推荐算法
        // 1. 分析用户历史行为中的内容特征
        // 2. 推荐与用户偏好特征相似的内容

        return new ArrayList<>();
    }

    @Override
    public List<RecommendationResult> hotRecommend(String itemType, Integer limit) {
        log.info("热门推荐，itemType: {}, limit: {}", itemType, limit);

        // TODO: 实现热门推荐算法
        // 1. 统计最近一段时间内的热门项
        // 2. 按热度排序返回

        LocalDateTime startTime = LocalDateTime.now().minusDays(7);
        LocalDateTime endTime = LocalDateTime.now();
        List<Map<String, Object>> topProducts = analyticsEventService.topViewedProducts(startTime, endTime, limit);

        List<RecommendationResult> results = new ArrayList<>();
        int rank = 1;
        for (Map<String, Object> product : topProducts) {
            RecommendationResult result = new RecommendationResult();
            result.setRecommendType("product");
            result.setRecommendItemId((Integer) product.get("product_id"));
            result.setRecommendItemType("product");
            result.setScore(new BigDecimal(product.get("view_count").toString()));
            result.setRankPosition(rank++);
            result.setReason("热门商品");
            result.setIsExposed(false);
            result.setIsClicked(false);
            result.setIsConverted(false);
            result.setCreatedAt(LocalDateTime.now());
            result.setUpdatedAt(LocalDateTime.now());
            
            results.add(result);
        }

        return results;
    }

    @Override
    public List<RecommendationResult> personalizedRecommend(Integer userId, String scene, Integer limit) {
        log.info("个性化推荐，userId: {}, scene: {}, limit: {}", userId, scene, limit);

        List<RecommendationStrategy> strategies = getByApplyScene(scene);
        if (strategies.isEmpty()) {
            strategies = Collections.singletonList(getDefaultStrategy());
        }

        List<RecommendationResult> allResults = new ArrayList<>();
        for (RecommendationStrategy strategy : strategies) {
            List<RecommendationResult> strategyResults = generateRecommendations(strategy.getId(), userId, limit);
            allResults.addAll(strategyResults);
        }

        // 按分数排序并去重
        Map<Integer, RecommendationResult> uniqueResults = new LinkedHashMap<>();
        allResults.stream()
                .sorted((r1, r2) -> r2.getScore().compareTo(r1.getScore()))
                .forEach(r -> {
                    if (!uniqueResults.containsKey(r.getRecommendItemId())) {
                        uniqueResults.put(r.getRecommendItemId(), r);
                    }
                });

        return uniqueResults.values().stream()
                .limit(limit)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public List<RecommendationResult> generateRecommendations(Integer strategyId, Integer userId, Integer limit) {
        log.info("生成推荐结果，strategyId: {}, userId: {}, limit: {}", strategyId, userId, limit);

        RecommendationStrategy strategy = strategyMapper.selectById(strategyId);
        if (strategy == null || !"active".equals(strategy.getStatus())) {
            return new ArrayList<>();
        }

        List<RecommendationResult> results;
        String algorithmType = strategy.getAlgorithmType();

        switch (algorithmType) {
            case "collaborative_filtering":
                results = collaborativeFilteringRecommend(userId, limit);
                break;
            case "content_based":
                results = contentBasedRecommend(userId, "product", limit);
                break;
            case "hot":
                results = hotRecommend("product", limit);
                break;
            default:
                results = collaborativeFilteringRecommend(userId, limit);
        }

        // 设置策略ID和批次ID
        String batchId = UUID.randomUUID().toString();
        for (RecommendationResult result : results) {
            result.setStrategyId(strategyId);
            result.setBatchId(batchId);
            resultMapper.insert(result);
        }

        log.info("推荐结果生成完成，数量: {}", results.size());
        return results;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchGenerateRecommendations(Integer strategyId, List<Integer> userIds, Integer limit) {
        log.info("批量生成推荐结果，strategyId: {}, 用户数: {}", strategyId, userIds.size());

        int totalGenerated = 0;
        for (Integer userId : userIds) {
            try {
                List<RecommendationResult> results = generateRecommendations(strategyId, userId, limit);
                totalGenerated += results.size();
            } catch (Exception e) {
                log.error("为用户 {} 生成推荐失败", userId, e);
            }
        }

        log.info("批量推荐结果生成完成，总数: {}", totalGenerated);
        return totalGenerated;
    }

    @Override
    public List<RecommendationResult> getUserRecommendations(Integer userId, Integer limit) {
        log.info("获取用户推荐列表，userId: {}, limit: {}", userId, limit);
        return resultMapper.selectTopByUserId(userId, limit);
    }

    @Override
    public List<RecommendationResult> getUserRecommendationsByStrategy(Integer userId, Integer strategyId) {
        log.info("获取用户特定策略推荐列表，userId: {}, strategyId: {}", userId, strategyId);
        return resultMapper.selectByUserIdAndStrategyId(userId, strategyId);
    }

    @Override
    public List<RecommendationResult> getUserRecommendationsByType(Integer userId, String recommendType, Integer limit) {
        log.info("获取用户特定类型推荐列表，userId: {}, recommendType: {}", userId, recommendType);
        return resultMapper.selectByUserIdAndRecommendType(userId, recommendType, limit);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsExposed(Long recommendationId) {
        log.info("标记推荐为已曝光，recommendationId: {}", recommendationId);
        int result = resultMapper.markAsExposed(recommendationId);
        return result > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsClicked(Long recommendationId) {
        log.info("标记推荐为已点击，recommendationId: {}", recommendationId);
        int result = resultMapper.markAsClicked(recommendationId);
        return result > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsConverted(Long recommendationId, String conversionType, Integer orderId, BigDecimal amount) {
        log.info("标记推荐为已转化，recommendationId: {}", recommendationId);
        int result = resultMapper.markAsConverted(recommendationId, conversionType, orderId, amount);
        return result > 0;
    }

    @Override
    public Map<String, Object> getStrategyStats(Integer strategyId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("获取推荐策略统计，strategyId: {}", strategyId);
        return resultMapper.getStrategyStats(strategyId, startTime, endTime);
    }

    @Override
    public List<Map<String, Object>> topRecommendedItems(Integer strategyId, Integer limit) {
        log.info("获取推荐项排行，strategyId: {}, limit: {}", strategyId, limit);
        return resultMapper.topRecommendedItems(strategyId, limit);
    }

    @Override
    public BigDecimal calculateSimilarity(Integer itemId1, Integer itemId2, String itemType) {
        log.info("计算推荐项相似度，itemId1: {}, itemId2: {}", itemId1, itemId2);

        // TODO: 实现相似度计算算法
        // 可以基于：
        // 1. 内容特征相似度（标签、类别等）
        // 2. 协同过滤相似度（用户行为重叠）
        // 3. 混合相似度

        return BigDecimal.ZERO;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateRecommendationModel(Integer strategyId) {
        log.info("更新推荐模型，strategyId: {}", strategyId);

        // TODO: 实现模型更新逻辑
        // 1. 重新训练模型
        // 2. 更新模型参数
        // 3. 清理旧的推荐结果

        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int cleanExpiredRecommendations(LocalDateTime beforeTime) {
        log.info("清理过期推荐结果，beforeTime: {}", beforeTime);

        LambdaQueryWrapper<RecommendationResult> wrapper = new LambdaQueryWrapper<>();
        wrapper.lt(RecommendationResult::getCreatedAt, beforeTime);

        // TODO: 实现删除逻辑
        return 0;
    }

    @Override
    public Map<String, Object> analyzeRecommendationEffect(Integer strategyId, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("分析推荐效果，strategyId: {}", strategyId);

        Map<String, Object> analysis = new HashMap<>();

        Map<String, Object> stats = getStrategyStats(strategyId, startTime, endTime);
        analysis.put("stats", stats);

        BigDecimal avgScore = resultMapper.getAverageScore(strategyId);
        analysis.put("averageScore", avgScore);

        List<Map<String, Object>> topItems = topRecommendedItems(strategyId, 10);
        analysis.put("topItems", topItems);

        // 计算点击率和转化率
        Long total = (Long) stats.get("total");
        Long clicked = (Long) stats.get("clicked");
        Long converted = (Long) stats.get("converted");

        if (total != null && total > 0) {
            BigDecimal clickRate = new BigDecimal(clicked != null ? clicked : 0)
                    .divide(new BigDecimal(total), 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal(100));
            analysis.put("clickRate", clickRate);

            BigDecimal convertRate = new BigDecimal(converted != null ? converted : 0)
                    .divide(new BigDecimal(total), 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal(100));
            analysis.put("convertRate", convertRate);
        }

        return analysis;
    }
}
