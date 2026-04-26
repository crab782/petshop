package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 建议统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "建议统计")
public class SuggestionStatisticsDTO {
    @Schema(description = "建议总数")
    private Long totalSuggestions;

    @Schema(description = "待处理数量")
    private Long pendingCount;

    @Schema(description = "已采纳数量")
    private Long acceptedCount;

    @Schema(description = "已拒绝数量")
    private Long rejectedCount;

    @Schema(description = "采纳率")
    private Double acceptanceRate;

    @Schema(description = "本月建议数")
    private Long monthCount;

    @Schema(description = "环比增长率")
    private Double growthRate;
}
