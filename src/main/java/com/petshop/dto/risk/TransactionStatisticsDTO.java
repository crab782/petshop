package com.petshop.dto.risk;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * 交易统计数据 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "交易统计数据")
public class TransactionStatisticsDTO {

    @Schema(description = "总交易数")
    private Long totalTransactions;

    @Schema(description = "高风险交易数")
    private Long highRiskCount;

    @Schema(description = "中风险交易数")
    private Long mediumRiskCount;

    @Schema(description = "低风险交易数")
    private Long lowRiskCount;

    @Schema(description = "虚假交易数")
    private Long fakeTransactionCount;

    @Schema(description = "恶意订单数")
    private Long maliciousOrderCount;

    @Schema(description = "刷单检测数")
    private Long brushOrderCount;

    @Schema(description = "待处理风险数")
    private Long pendingCount;

    @Schema(description = "处理中风险数")
    private Long processingCount;

    @Schema(description = "已处理风险数")
    private Long resolvedCount;

    @Schema(description = "已忽略风险数")
    private Long ignoredCount;

    @Schema(description = "总交易金额")
    private BigDecimal totalAmount;

    @Schema(description = "高风险交易金额")
    private BigDecimal highRiskAmount;

    @Schema(description = "平均风险评分")
    private BigDecimal averageRiskScore;

    @Schema(description = "风险交易占比（%）")
    private BigDecimal riskPercentage;
}
