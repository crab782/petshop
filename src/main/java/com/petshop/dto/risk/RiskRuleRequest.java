package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "风控规则请求")
public class RiskRuleRequest {

    @Schema(description = "规则ID")
    private Long id;

    @Schema(description = "规则名称")
    @NotBlank(message = "规则名称不能为空")
    @Size(max = 100, message = "规则名称不能超过100字符")
    private String ruleName;

    @Schema(description = "规则编码")
    @NotBlank(message = "规则编码不能为空")
    @Size(max = 50, message = "规则编码不能超过50字符")
    private String ruleCode;

    @Schema(description = "规则类型")
    @NotBlank(message = "规则类型不能为空")
    private String ruleType;

    @Schema(description = "模型ID")
    private Long modelId;

    @Schema(description = "规则描述")
    @Size(max = 500, message = "规则描述不能超过500字符")
    private String description;

    @Schema(description = "规则条件JSON")
    private String ruleCondition;

    @Schema(description = "风险分数阈值")
    @Min(value = 0, message = "风险分数阈值不能小于0")
    @Max(value = 100, message = "风险分数阈值不能大于100")
    private Integer riskThreshold;

    @Schema(description = "风险等级")
    private String riskLevel;

    @Schema(description = "执行动作")
    private String action;

    @Schema(description = "动作参数JSON")
    private String actionParams;

    @Schema(description = "优先级")
    @Min(value = 1, message = "优先级不能小于1")
    private Integer priority;

    @Schema(description = "状态：enabled-启用，disabled-禁用")
    private String status;

    @Schema(description = "生效开始时间")
    private LocalDateTime effectiveStartTime;

    @Schema(description = "生效结束时间")
    private LocalDateTime effectiveEndTime;

    @Schema(description = "页码")
    @Min(value = 1, message = "页码最小为1")
    private Integer pageNum = 1;

    @Schema(description = "每页数量")
    @Min(value = 1, message = "每页数量最小为1")
    @Max(value = 100, message = "每页数量最大为100")
    private Integer pageSize = 10;
}
