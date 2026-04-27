package com.petshop.service.analytics;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.analytics.RecommendationResult;
import com.petshop.entity.analytics.RecommendationStrategy;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 智能推荐 Service 接口
 * 负责协同过滤推荐、内容推荐、热门推荐等功能
 *
 * @author Petshop
 * @since 2026-04-27
 */
public interface RecommendationService {

    /**
     * 创建推荐策略
     *
     * @param strategyName   策略名称
     * @param strategyCode   策略代码
     * @param strategyType   策略类型
     * @param algorithmType  算法类型
     * @param description    描述
     * @param configJson     配置 JSON
     * @param weight         权重
     * @param priority       优先级
     * @param createdBy      创建人 ID
     * @return 推荐策略实体
     */
    RecommendationStrategy createStrategy(String strategyName, String strategyCode, String strategyType,
                                          String algorithmType, String description, String configJson,
                                          BigDecimal weight, Integer priority, Integer createdBy);

    /**
     * 更新推荐策略
     *
     * @param id           策略 ID
     * @param strategyName 策略名称
     * @param description  描述
     * @param configJson   配置 JSON
     * @param weight       权重
     * @param priority     优先级
     * @return 是否成功
     */
    boolean updateStrategy(Integer id, String strategyName, String description,
                          String configJson, BigDecimal weight, Integer priority);

    /**
     * 删除推荐策略
     *
     * @param id 策略 ID
     * @return 是否成功
     */
    boolean deleteStrategy(Integer id);

    /**
     * 启用/禁用推荐策略
     *
     * @param id      策略 ID
     * @param enabled 是否启用
     * @return 是否成功
     */
    boolean toggleStrategy(Integer id, boolean enabled);

    /**
     * 获取活跃的推荐策略列表
     *
     * @return 推荐策略列表
     */
    List<RecommendationStrategy> getActiveStrategies();

    /**
     * 根据策略代码获取推荐策略
     *
     * @param strategyCode 策略代码
     * @return 推荐策略实体
     */
    RecommendationStrategy getByStrategyCode(String strategyCode);

    /**
     * 根据应用场景获取推荐策略
     *
     * @param applyScene 应用场景
     * @return 推荐策略列表
     */
    List<RecommendationStrategy> getByApplyScene(String applyScene);

    /**
     * 根据策略类型获取推荐策略
     *
     * @param strategyType 策略类型
     * @return 推荐策略列表
     */
    List<RecommendationStrategy> getByStrategyType(String strategyType);

    /**
     * 获取默认推荐策略
     *
     * @return 默认推荐策略
     */
    RecommendationStrategy getDefaultStrategy();

    /**
     * 分页查询推荐策略列表
     *
     * @param page         分页参数
     * @param strategyName 策略名称
     * @param strategyType 策略类型
     * @param status       状态
     * @return 推荐策略分页列表
     */
    Page<RecommendationStrategy> getStrategiesPage(Page<RecommendationStrategy> page, String strategyName,
                                                    String strategyType, String status);

    /**
     * 协同过滤推荐算法
     * 基于用户行为相似度进行推荐
     *
     * @param userId 用户 ID
     * @param limit  推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> collaborativeFilteringRecommend(Integer userId, Integer limit);

    /**
     * 内容推荐算法
     * 基于内容特征相似度进行推荐
     *
     * @param userId   用户 ID
     * @param itemType 推荐项类型（product/service）
     * @param limit    推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> contentBasedRecommend(Integer userId, String itemType, Integer limit);

    /**
     * 热门推荐算法
     * 基于热度排序进行推荐
     *
     * @param itemType 推荐项类型（product/service）
     * @param limit    推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> hotRecommend(String itemType, Integer limit);

    /**
     * 个性化推荐
     * 综合多种推荐算法进行推荐
     *
     * @param userId 用户 ID
     * @param scene  应用场景
     * @param limit  推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> personalizedRecommend(Integer userId, String scene, Integer limit);

    /**
     * 生成推荐结果
     * 执行推荐策略并生成推荐结果
     *
     * @param strategyId 策略 ID
     * @param userId     用户 ID
     * @param limit      推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> generateRecommendations(Integer strategyId, Integer userId, Integer limit);

    /**
     * 批量生成推荐结果
     * 为多个用户生成推荐结果
     *
     * @param strategyId 策略 ID
     * @param userIds    用户 ID 列表
     * @param limit      推荐数量
     * @return 生成的推荐结果总数
     */
    int batchGenerateRecommendations(Integer strategyId, List<Integer> userIds, Integer limit);

    /**
     * 获取用户推荐列表
     *
     * @param userId 用户 ID
     * @param limit  推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> getUserRecommendations(Integer userId, Integer limit);

    /**
     * 获取用户特定策略的推荐列表
     *
     * @param userId     用户 ID
     * @param strategyId 策略 ID
     * @return 推荐结果列表
     */
    List<RecommendationResult> getUserRecommendationsByStrategy(Integer userId, Integer strategyId);

    /**
     * 获取用户特定类型的推荐列表
     *
     * @param userId        用户 ID
     * @param recommendType 推荐类型
     * @param limit         推荐数量
     * @return 推荐结果列表
     */
    List<RecommendationResult> getUserRecommendationsByType(Integer userId, String recommendType, Integer limit);

    /**
     * 标记推荐为已曝光
     *
     * @param recommendationId 推荐 ID
     * @return 是否成功
     */
    boolean markAsExposed(Long recommendationId);

    /**
     * 标记推荐为已点击
     *
     * @param recommendationId 推荐 ID
     * @return 是否成功
     */
    boolean markAsClicked(Long recommendationId);

    /**
     * 标记推荐为已转化
     *
     * @param recommendationId 推荐 ID
     * @param conversionType   转化类型
     * @param orderId          订单 ID
     * @param amount           转化金额
     * @return 是否成功
     */
    boolean markAsConverted(Long recommendationId, String conversionType, Integer orderId, BigDecimal amount);

    /**
     * 获取推荐策略统计
     *
     * @param strategyId 策略 ID
     * @param startTime  开始时间
     * @param endTime    结束时间
     * @return 统计数据
     */
    Map<String, Object> getStrategyStats(Integer strategyId, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 获取推荐项排行
     *
     * @param strategyId 策略 ID
     * @param limit      限制数量
     * @return 推荐项排行
     */
    List<Map<String, Object>> topRecommendedItems(Integer strategyId, Integer limit);

    /**
     * 计算推荐项相似度
     *
     * @param itemId1 推荐项 ID 1
     * @param itemId2 推荐项 ID 2
     * @param itemType 推荐项类型
     * @return 相似度分数
     */
    BigDecimal calculateSimilarity(Integer itemId1, Integer itemId2, String itemType);

    /**
     * 更新推荐模型
     * 重新训练推荐模型
     *
     * @param strategyId 策略 ID
     * @return 是否成功
     */
    boolean updateRecommendationModel(Integer strategyId);

    /**
     * 清理过期推荐结果
     *
     * @param beforeTime 清理此时间之前的数据
     * @return 清理的记录数
     */
    int cleanExpiredRecommendations(LocalDateTime beforeTime);

    /**
     * 获取推荐效果分析
     *
     * @param strategyId 策略 ID
     * @param startTime  开始时间
     * @param endTime    结束时间
     * @return 效果分析数据
     */
    Map<String, Object> analyzeRecommendationEffect(Integer strategyId, LocalDateTime startTime, LocalDateTime endTime);
}
