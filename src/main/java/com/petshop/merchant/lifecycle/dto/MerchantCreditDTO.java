package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户信用 DTO
 * 
 * 用于商户信用信息的传输和展示，包含完整的信用评分详情。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Schema(description = "商户信用信息")
public class MerchantCreditDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商户 ID")
    private Long merchantId;

    @Schema(description = "商户名称")
    private String merchantName;

    @Schema(description = "信用总分（0-100）")
    private Integer creditScore;

    @Schema(description = "信用等级（EXCELLENT-优秀、GOOD-良好、AVERAGE-一般、POOR-较差、BAD-差）")
    private String creditLevel;

    @Schema(description = "信用等级名称")
    private String creditLevelName;

    @Schema(description = "履约率得分（权重 30%）")
    private BigDecimal completionRate;

    @Schema(description = "投诉率得分（权重 25%）")
    private BigDecimal complaintRate;

    @Schema(description = "服务质量得分（权重 25%）")
    private BigDecimal serviceQualityScore;

    @Schema(description = "合规经营得分（权重 20%）")
    private BigDecimal complianceScore;

    @Schema(description = "上次计算时间")
    private LocalDateTime lastCalculationTime;

    @Schema(description = "手动调整分数")
    private Integer manualAdjustScore;

    @Schema(description = "调整原因")
    private String adjustReason;

    @Schema(description = "调整时间")
    private LocalDateTime adjustTime;

    @Schema(description = "调整人 ID")
    private Long adjustBy;

    @Schema(description = "调整人姓名")
    private String adjustByName;

    @Schema(description = "信用额度")
    private BigDecimal creditAmount;

    @Schema(description = "已用额度")
    private BigDecimal usedAmount;

    @Schema(description = "可用额度")
    private BigDecimal availableAmount;

    @Schema(description = "信用状态")
    private String status;

    @Schema(description = "创建时间")
    private LocalDateTime createdTime;

    @Schema(description = "更新时间")
    private LocalDateTime updatedTime;
}
