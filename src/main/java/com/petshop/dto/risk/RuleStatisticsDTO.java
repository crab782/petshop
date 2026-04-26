package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 规则统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "规则统计")
public class RuleStatisticsDTO {

    @Schema(description = "总规则数")
    private Long totalRules;

    @Schema(description = "启用规则数")
    private Long enabledRules;

    @Schema(description = "禁用规则数")
    private Long disabledRules;

    @Schema(description = "规则匹配次数")
    private Long matchCount;

    @Schema(description = "规则执行成功次数")
    private Long successCount;

    @Schema(description = "规则执行失败次数")
    private Long failCount;

    @Schema(description = "平均执行时长（ms）")
    private Long avgExecutionTime;

    @Schema(description = "规则覆盖率（%）")
    private java.math.BigDecimal coverageRate;
}
