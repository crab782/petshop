package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "风控规则请求")
public class RiskRuleRequest {
    @Schema(description = "规则 ID")
    private Long id;

    @Schema(description = "规则编码")
    private String ruleCode;

    @Schema(description = "规则名称")
    @NotBlank(message = "规则名称不能为空")
    private String ruleName;

    @Schema(description = "规则类型：transaction-交易，content-内容，qualification-资质，security-安全")
    @NotBlank(message = "规则类型不能为空")
    private String ruleType;

    @Schema(description = "模型类型")
    private String modelType;

    @Schema(description = "规则表达式")
    private String expression;

    @Schema(description = "规则表达式")
    @NotBlank(message = "规则表达式不能为空")
    private String ruleExpression;

    @Schema(description = "风险等级：low-低级，medium-中级，high-高级")
    @NotBlank(message = "风险等级不能为空")
    private String riskLevel;

    @Schema(description = "触发阈值")
    private Double threshold;

    @Schema(description = "执行动作：block-拦截，warn-警告，review-审核")
    @NotBlank(message = "执行动作不能为空")
    private String action;

    @Schema(description = "启用状态")
    private Boolean enabled;

    @Schema(description = "状态")
    private String status;

    @Schema(description = "优先级")
    private Integer priority;

    @Schema(description = "关键字搜索")
    private String keyword;

    @Schema(description = "分页：页码")
    private Integer page = 1;

    @Schema(description = "分页：每页数量")
    private Integer size = 10;

    @Schema(description = "分页：页码")
    private Integer pageNum = 1;

    @Schema(description = "分页：每页数量")
    private Integer pageSize = 10;
}
