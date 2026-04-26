package com.petshop.finance.service;

import com.petshop.finance.entity.CreditAssessment;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 信用评估服务接口
 */
public interface CreditAssessmentService {

    /**
     * 执行用户信用评估
     * @param userId 用户ID
     * @return 信用评估结果
     */
    CreditAssessment assessUserCredit(Integer userId);

    /**
     * 执行商家信用评估
     * @param merchantId 商家ID
     * @return 信用评估结果
     */
    CreditAssessment assessMerchantCredit(Integer merchantId);

    /**
     * 根据ID查询信用评估记录
     * @param id 评估记录ID
     * @return 信用评估记录
     */
    CreditAssessment findById(Integer id);

    /**
     * 查询用户最新的信用评估记录
     * @param userId 用户ID
     * @return 最新的信用评估记录
     */
    CreditAssessment findLatestByUserId(Integer userId);

    /**
     * 查询商家最新的信用评估记录
     * @param merchantId 商家ID
     * @return 最新的信用评估记录
     */
    CreditAssessment findLatestByMerchantId(Integer merchantId);

    /**
     * 查询用户所有的信用评估记录
     * @param userId 用户ID
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findAllByUserId(Integer userId);

    /**
     * 查询商家所有的信用评估记录
     * @param merchantId 商家ID
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findAllByMerchantId(Integer merchantId);

    /**
     * 根据信用等级查询评估记录
     * @param creditLevel 信用等级（AAA/AA/A/BBB/BB/B/CCC/CC/C/D）
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findByCreditLevel(String creditLevel);

    /**
     * 根据风险等级查询评估记录
     * @param riskLevel 风险等级（low/medium/high/very_high）
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findByRiskLevel(String riskLevel);

    /**
     * 查询指定时间范围内的评估记录
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findByTimeRange(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 查询信用评分低于指定值的评估记录
     * @param score 信用评分阈值
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findByScoreBelow(Integer score);

    /**
     * 查询信用评分在指定范围内的评估记录
     * @param minScore 最小评分
     * @param maxScore 最大评分
     * @return 信用评估记录列表
     */
    List<CreditAssessment> findByScoreRange(Integer minScore, Integer maxScore);

    /**
     * 计算信用评分（300-900分）
     * @param userId 用户ID（可选）
     * @param merchantId 商家ID（可选）
     * @return 信用评分
     */
    int calculateCreditScore(Integer userId, Integer merchantId);

    /**
     * 根据信用评分评定信用等级
     * @param creditScore 信用评分
     * @return 信用等级（AAA/AA/A/BBB/BB/B/CCC/CC/C/D）
     */
    String determineCreditLevel(int creditScore);

    /**
     * 根据信用评分评定风险等级
     * @param creditScore 信用评分
     * @return 风险等级（low/medium/high/very_high）
     */
    String determineRiskLevel(int creditScore);

    /**
     * 获取信用评估统计数据
     * @return 统计数据（各等级数量、平均分等）
     */
    Map<String, Object> getCreditStatistics();

    /**
     * 统计指定信用等级的数量
     * @param creditLevel 信用等级
     * @return 数量
     */
    int countByCreditLevel(String creditLevel);

    /**
     * 统计指定风险等级的数量
     * @param riskLevel 风险等级
     * @return 数量
     */
    int countByRiskLevel(String riskLevel);

    /**
     * 删除信用评估记录
     * @param id 评估记录ID
     */
    void delete(Integer id);

    /**
     * 检查信用评估是否有效
     * @param assessment 信用评估记录
     * @return 是否有效
     */
    boolean isAssessmentValid(CreditAssessment assessment);
}
