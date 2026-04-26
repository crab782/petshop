package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 风险评估结果 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "风险评估结果")
public class RiskAssessmentResult {

    @Schema(description = "模型 ID")
    private Integer modelId;

    @Schema(description = "风险评分")
    private Integer riskScore;

    @Schema(description = "风险等级")
    private String riskLevel;

    @Schema(description = "风险标签")
    private String riskTags;

    @Schema(description = "评估详情")
    private String details;

    @Schema(description = "建议动作")
    private String suggestedAction;
}
