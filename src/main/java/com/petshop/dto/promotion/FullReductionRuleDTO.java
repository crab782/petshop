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
@Schema(description = "满减规则DTO")
public class FullReductionRuleDTO {

    @Schema(description = "规则ID")
    private Long id;

    @Schema(description = "活动ID")
    private Long activityId;

    @Schema(description = "满足金额")
    private BigDecimal thresholdAmount;

    @Schema(description = "减免金额")
    private BigDecimal reductionAmount;

    @Schema(description = "规则描述")
    private String description;

    @Schema(description = "排序")
    private Integer sortOrder;
}
