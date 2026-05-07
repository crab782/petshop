package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 分层变更日志 DTO
 * 
 * 用于分层变更历史记录的传输和展示
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@Schema(description = "分层变更日志")
public class TierChangeLogDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "主键 ID")
    private Long id;

    @Schema(description = "商户 ID")
    private Long merchantId;

    @Schema(description = "商户名称")
    private String merchantName;

    @Schema(description = "变更前分层等级")
    private String previousTier;

    @Schema(description = "变更前分层名称")
    private String previousTierName;

    @Schema(description = "变更后分层等级")
    private String newTier;

    @Schema(description = "变更后分层名称")
    private String newTierName;

    @Schema(description = "变更类型")
    private String changeType;

    @Schema(description = "变更类型名称")
    private String changeTypeName;

    @Schema(description = "变更原因")
    private String changeReason;

    @Schema(description = "变更时 GMV")
    private BigDecimal gmvAtChange;

    @Schema(description = "变更时信用分数")
    private Integer creditScoreAtChange;

    @Schema(description = "创建时间")
    private LocalDateTime createdTime;
}
