package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Map;

/**
 * 分层统计 DTO
 * 
 * 用于商户分层统计数据的传输和展示
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@Schema(description = "分层统计信息")
public class TierStatisticsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "总商户数")
    private Integer totalMerchants;

    @Schema(description = "各分层商户数（BRONZE/SILVER/GOLD/PLATINUM/DIAMOND）")
    private Map<String, Integer> tierMerchantCount;

    @Schema(description = "各分层占比（百分比）")
    private Map<String, BigDecimal> tierPercentage;

    @Schema(description = "总月 GMV")
    private BigDecimal totalMonthlyGmv;

    @Schema(description = "各分层 GMV 汇总")
    private Map<String, BigDecimal> tierGmvSum;

    @Schema(description = "平均佣金比例")
    private BigDecimal avgCommissionRate;

    @Schema(description = "本月升级商户数")
    private Integer upgradeCountThisMonth;

    @Schema(description = "本月降级商户数")
    private Integer downgradeCountThisMonth;

    @Schema(description = "分层变更统计")
    private Map<String, Object> tierChangeStats;
}
