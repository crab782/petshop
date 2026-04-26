package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

/**
 * 调查统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SurveyStatsDTO {
    
    /**
     * 调查 ID
     */
    private Integer surveyId;
    
    /**
     * 调查标题
     */
    private String surveyTitle;
    
    /**
     * 调查类型：satisfaction-满意度，product-产品调研，service-服务调研，market-市场调研，other-其他
     */
    private String surveyType;
    
    /**
     * 总发放问卷数
     */
    private Long totalDistributed;
    
    /**
     * 回收问卷数
     */
    private Long totalResponses;
    
    /**
     * 有效问卷数
     */
    private Long validResponses;
    
    /**
     * 无效问卷数
     */
    private Long invalidResponses;
    
    /**
     * 回收率（百分比）
     */
    private Double responseRate;
    
    /**
     * 有效率（百分比）
     */
    private Double validRate;
    
    /**
     * 平均完成时长（秒）
     */
    private Double averageCompletionTime;
    
    /**
     * 总体满意度（1-5 分）
     */
    private Double overallSatisfaction;
    
    /**
     * 各维度评分
     */
    private Double productQualityScore;
    
    /**
     * 服务质量评分
     */
    private Double serviceQualityScore;
    
    /**
     * 环境质量评分
     */
    private Double environmentScore;
    
    /**
     * 价格满意度评分
     */
    private Double priceSatisfactionScore;
    
    /**
     * 推荐意愿评分（NPS）
     */
    private Double npsScore;
    
    /**
     * 好评数（4-5 星）
     */
    private Long positiveCount;
    
    /**
     * 中评数（3 星）
     */
    private Long neutralCount;
    
    /**
     * 差评数（1-2 星）
     */
    private Long negativeCount;
    
    /**
     * 好评率（百分比）
     */
    private Double positiveRate;
    
    /**
     * 中评率（百分比）
     */
    private Double neutralRate;
    
    /**
     * 差评率（百分比）
     */
    private Double negativeRate;
    
    /**
     * 客户建议关键词（Top 10，JSON 格式）
     */
    private String topKeywords;
    
    /**
     * 主要问题反馈（JSON 格式）
     */
    private String mainIssues;
    
    /**
     * 改进建议（JSON 格式）
     */
    private String improvementSuggestions;
}
