package com.petshop.dto.promotion;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "满减计算结果DTO")
public class FullReductionResultDTO {

    @Schema(description = "原始金额")
    private BigDecimal originalAmount;

    @Schema(description = "满足的规则ID")
    private Long matchedRuleId;

    @Schema(description = "减免金额")
    private BigDecimal reductionAmount;

    @Schema(description = "最终金额")
    private BigDecimal finalAmount;

    @Schema(description = "规则描述")
    private String ruleDescription;
}
