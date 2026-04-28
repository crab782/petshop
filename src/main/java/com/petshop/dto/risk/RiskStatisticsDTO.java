package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 风险统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "风险统计信息")
public class RiskStatisticsDTO {

    @Schema(description = "统计时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime statsTime;

    @Schema(description = "统计维度：date-按日期，hour-按小时，type-按类型，level-按等级")
    private String dimension;

    @Schema(description = "统计时间范围：today-今日，week-本周，month-本月，year-本年，custom-自定义")
    private String timeRange;

    @Schema(description = "开始时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime;

    @Schema(description = "总风险数")
    private Integer totalCount;

    @Schema(description = "高风险数")
    private Integer highRiskCount;

    @Schema(description = "中风险数")
    private Integer mediumRiskCount;

    @Schema(description = "低风险数")
    private Integer lowRiskCount;

    @Schema(description = "待处理数")
    private Integer pendingCount;

    @Schema(description = "处理中数")
    private Integer processingCount;

    @Schema(description = "已完成数")
    private Integer completedCount;

    @Schema(description = "平均风险评分")
    private Double avgRiskScore;

    @Schema(description = "风险分布")
    private RiskDistribution distribution;

    @Schema(description = "趋势数据列表")
    private List<TrendDataItem> trendData;

    @Schema(description = "分类统计列表")
    private List<CategoryStatsItem> categoryStats;

    @Schema(description = "Top 排名列表")
    private List<TopRankItem> topRanks;

    /**
     * 风险分布
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RiskDistribution {
        @Schema(description = "交易风险占比")
        private Double transactionRiskPercent;

        @Schema(description = "内容风险占比")
        private Double contentRiskPercent;

        @Schema(description = "资质风险占比")
        private Double qualificationRiskPercent;

        @Schema(description = "数据风险占比")
        private Double dataRiskPercent;

        @Schema(description = "安全风险占比")
        private Double securityRiskPercent;
    }

    /**
     * 趋势数据项
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrendDataItem {
        @Schema(description = "时间点")
        private String timePoint;

        @Schema(description = "总数量")
        private Integer totalCount;

        @Schema(description = "高风险数量")
        private Integer highRiskCount;

        @Schema(description = "中风险数量")
        private Integer mediumRiskCount;

        @Schema(description = "低风险数量")
        private Integer lowRiskCount;

        @Schema(description = "平均风险评分")
        private Double avgRiskScore;
    }

    /**
     * 分类统计项
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategoryStatsItem {
        @Schema(description = "分类名称")
        private String categoryName;

        @Schema(description = "分类类型")
        private String categoryType;

        @Schema(description = "总数量")
        private Integer totalCount;

        @Schema(description = "高风险数量")
        private Integer highRiskCount;

        @Schema(description = "待处理数量")
        private Integer pendingCount;

        @Schema(description = "平均风险评分")
        private Double avgRiskScore;

        @Schema(description = "环比增长率")
        private Double growthRate;
    }

    /**
     * Top 排名项
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TopRankItem {
        @Schema(description = "排名")
        private Integer rank;

        @Schema(description = "对象 ID")
        private Long objectId;

        @Schema(description = "对象名称")
        private String objectName;

        @Schema(description = "对象类型：user-用户，merchant-商家，order-订单")
        private String objectType;

        @Schema(description = "风险数量")
        private Integer riskCount;

        @Schema(description = "平均风险评分")
        private Double avgRiskScore;
    }
}
