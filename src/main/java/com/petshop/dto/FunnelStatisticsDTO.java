package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "漏斗统计DTO")
public class FunnelStatisticsDTO {

    @Schema(description = "漏斗ID")
    private Long funnelId;

    @Schema(description = "漏斗名称")
    private String funnelName;

    @Schema(description = "漏斗阶段列表")
    private List<FunnelStage> stages;

    @Schema(description = "总转化率")
    private BigDecimal totalConversionRate;

    @Schema(description = "平均转化时间（秒）")
    private Long avgConversionTime;

    @Schema(description = "总用户数")
    private Long totalUsers;

    @Schema(description = "完成用户数")
    private Long completedUsers;

    @Schema(description = "步骤统计列表")
    private List<StepStatistics> stepStatistics;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FunnelStage {
        private String stageName;
        private Integer stageOrder;
        private Long userCount;
        private BigDecimal conversionRate;
        private BigDecimal dropOffRate;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StepStatistics {
        private Integer stepNumber;
        private String stepName;
        private Long userCount;
        private Double conversionRate;
        private Double dropOffRate;
    }
}
