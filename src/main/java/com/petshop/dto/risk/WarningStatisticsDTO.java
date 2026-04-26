package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 预警统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "预警统计")
public class WarningStatisticsDTO {

    @Schema(description = "总预警数")
    private Long totalWarnings;

    @Schema(description = "待处理预警数")
    private Long pendingCount;

    @Schema(description = "处理中预警数")
    private Long processingCount;

    @Schema(description = "已处理预警数")
    private Long resolvedCount;

    @Schema(description = "已忽略预警数")
    private Long ignoredCount;

    @Schema(description = "高危预警数")
    private Long highLevelCount;

    @Schema(description = "中危预警数")
    private Long mediumLevelCount;

    @Schema(description = "低危预警数")
    private Long lowLevelCount;

    @Schema(description = "通知发送数")
    private Long notifiedCount;

    @Schema(description = "通知失败数")
    private Long notifyFailedCount;

    @Schema(description = "平均处理时长（分钟）")
    private java.math.BigDecimal avgHandleDuration;

    @Schema(description = "预警处理率（%）")
    private java.math.BigDecimal handleRate;
}
