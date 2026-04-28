package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "违规统计DTO")
public class ViolationStatisticsDTO {

    @Schema(description = "总违规数")
    private Long totalViolations;

    @Schema(description = "待处理数")
    private Long pendingCount;

    @Schema(description = "已处理数")
    private Long handledCount;

    @Schema(description = "严重违规数")
    private Long severeCount;

    @Schema(description = "一般违规数")
    private Long normalCount;
}
