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
 * 风险趋势 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "风险趋势信息")
public class RiskTrendDTO {

    @Schema(description = "趋势 ID")
    private Long id;

    @Schema(description = "趋势类型：transaction-交易趋势，content-内容趋势，qualification-资质趋势，data-数据趋势，security-安全趋势")
    private String trendType;

    @Schema(description = "统计维度：hour-按小时，day-按天，week-按周，month-按月")
    private String dimension;

    @Schema(description = "趋势数据")
    private List<TrendPoint> trendPoints;

    @Schema(description = "趋势分析")
    private TrendAnalysis analysis;

    @Schema(description = "预测数据")
    private List<PredictionPoint> predictions;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 趋势点
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrendPoint {
        @Schema(description = "时间点")
        private String timePoint;

        @Schema(description = "时间戳")
        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime timestamp;

        @Schema(description = "总数量")
        private Integer totalCount;

        @Schema(description = "高风险数量")
        private Integer highRiskCount;

        @Schema(description = "中风险数量")
        private Integer mediumRiskCount;

        @Schema(description = "低风险数量")
        private Integer lowRiskCount;

        @Schema(description = "待处理数量")
        private Integer pendingCount;

        @Schema(description = "平均风险评分")
        private Double avgRiskScore;

        @Schema(description = "环比增长率")
        private Double growthRate;

        @Schema(description = "同比增长率")
        private Double yearOverYearGrowthRate;
    }

    /**
     * 预测点
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PredictionPoint {
        @Schema(description = "预测时间点")
        private String timePoint;

        @Schema(description = "预测数量")
        private Integer predictedCount;

        @Schema(description = "置信区间下限")
        private Integer confidenceLower;

        @Schema(description = "置信区间上限")
        private Integer confidenceUpper;

        @Schema(description = "置信度")
        private Double confidence;
    }

    /**
     * 趋势分析
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrendAnalysis {
        @Schema(description = "趋势方向：up-上升，down-下降，stable-平稳")
        private String trendDirection;

        @Schema(description = "趋势强度：strong-强，moderate-中等，weak-弱")
        private String trendStrength;

        @Schema(description = "趋势斜率")
        private Double trendSlope;

        @Schema(description = "峰值点")
        private String peakPoint;

        @Schema(description = "谷值点")
        private String valleyPoint;

        @Schema(description = "平均值")
        private Double average;

        @Schema(description = "标准差")
        private Double standardDeviation;

        @Schema(description = "波动率")
        private Double volatility;

        @Schema(description = "周期性：daily-日周期，weekly-周周期，monthly-月周期，none-无周期")
        private String periodicity;

        @Schema(description = "异常点列表")
        private List<String> anomalyPoints;

        @Schema(description = "分析结论")
        private String conclusion;

        @Schema(description = "建议措施")
        private List<String> suggestions;
    }

    /**
     * 风险趋势对比
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrendComparison {
        @Schema(description = "对比类型：period-时间段对比，type-类型对比，level-等级对比")
        private String comparisonType;

        @Schema(description = "对比数据")
        private Map<String, List<TrendPoint>> comparisonData;

        @Schema(description = "差异分析")
        private String differenceAnalysis;

        @Schema(description = "变化率")
        private Double changeRate;
    }
}
