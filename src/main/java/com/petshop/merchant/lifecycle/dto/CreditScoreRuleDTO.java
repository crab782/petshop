package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 信用评分规则 DTO
 * 
 * 用于信用评分规则信息的传输和展示。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Schema(description = "信用评分规则信息")
public class CreditScoreRuleDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "规则名称")
    private String ruleName;

    @Schema(description = "规则类型（positive-正面规则，negative-负面规则）")
    private String ruleType;

    @Schema(description = "规则类型名称")
    private String ruleTypeName;

    @Schema(description = "指标名称")
    private String indicator;

    @Schema(description = "权重（百分比）")
    private Integer weight;

    @Schema(description = "分数变化值（正数加分，负数扣分）")
    private Integer scoreChange;

    @Schema(description = "触发条件（JSON格式）")
    private String triggerCondition;

    @Schema(description = "规则描述")
    private String description;

    @Schema(description = "是否启用（1-启用，0-禁用）")
    private Boolean isActive;

    @Schema(description = "创建时间")
    private LocalDateTime createdTime;

    @Schema(description = "更新时间")
    private LocalDateTime updatedTime;
}
