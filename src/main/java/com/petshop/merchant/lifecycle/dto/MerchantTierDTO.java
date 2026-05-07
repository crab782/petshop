package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 商户分层 DTO
 * 
 * 用于商户分层信息的传输和展示
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@Schema(description = "商户分层信息")
public class MerchantTierDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商户 ID")
    private Long merchantId;

    @Schema(description = "商户名称")
    private String merchantName;

    @Schema(description = "分层等级（BRONZE/SILVER/GOLD/PLATINUM/DIAMOND）")
    private String tierLevel;

    @Schema(description = "分层等级名称")
    private String tierLevelName;

    @Schema(description = "月 GMV")
    private BigDecimal monthlyGmv;

    @Schema(description = "分层开始时间")
    private LocalDateTime tierStartTime;

    @Schema(description = "分层结束时间")
    private LocalDateTime tierEndTime;

    @Schema(description = "流量倾斜比例")
    private Integer trafficBoost;

    @Schema(description = "佣金比例")
    private BigDecimal commissionRate;

    @Schema(description = "权益列表")
    private List<TierBenefitsDTO> benefits;

    @Schema(description = "权益配置")
    private Map<String, Object> benefitsConfig;

    @Schema(description = "是否自动升级")
    private Boolean autoUpgrade;

    @Schema(description = "是否自动降级")
    private Boolean autoDowngrade;

    @Schema(description = "创建时间")
    private LocalDateTime createdTime;

    @Schema(description = "更新时间")
    private LocalDateTime updatedTime;
}
