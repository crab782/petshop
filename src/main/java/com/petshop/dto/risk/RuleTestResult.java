package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 规则测试结果 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "规则测试结果")
public class RuleTestResult {

    @Schema(description = "规则 ID")
    private Integer ruleId;

    @Schema(description = "测试数据总数")
    private int totalTests;

    @Schema(description = "匹配数量")
    private int matchedCount;

    @Schema(description = "未匹配数量")
    private int unmatchedCount;

    @Schema(description = "匹配率（%）")
    private double matchRate;

    @Schema(description = "平均执行时长（ms）")
    private long avgExecutionTime;

    @Schema(description = "测试结果")
    private String testResult;
}
