package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 规则执行结果 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "规则执行结果")
public class RuleExecutionResult {

    @Schema(description = "规则 ID")
    private Integer ruleId;

    @Schema(description = "规则编码")
    private String ruleCode;

    @Schema(description = "是否匹配")
    private boolean matched;

    @Schema(description = "执行动作")
    private String action;

    @Schema(description = "执行结果")
    private String result;

    @Schema(description = "执行消息")
    private String message;
}
