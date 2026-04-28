package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "公文统计DTO")
public class DocumentStatsDTO {

    @Schema(description = "总公文数")
    private Long totalDocuments;

    @Schema(description = "待处理数")
    private Long pendingCount;

    @Schema(description = "处理中数")
    private Long processingCount;

    @Schema(description = "已完成数")
    private Long completedCount;

    @Schema(description = "本月新增数")
    private Long monthlyNewCount;

    @Schema(description = "平均处理时长（小时）")
    private Double avgProcessTime;
}
