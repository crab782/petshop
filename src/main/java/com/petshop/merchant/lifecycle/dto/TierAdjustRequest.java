package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.io.Serializable;

/**
 * 分层调整请求 DTO
 * 
 * 用于管理端手动调整商户分层
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Data
@Schema(description = "分层调整请求")
public class TierAdjustRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "商户 ID")
    @NotNull(message = "商户 ID 不能为空")
    private Long merchantId;

    @Schema(description = "目标分层等级")
    @NotBlank(message = "目标分层等级不能为空")
    private String targetTier;

    @Schema(description = "调整原因")
    @NotBlank(message = "调整原因不能为空")
    private String reason;

    @Schema(description = "调整类型（MANUAL_ADJUST-手动调整）")
    private String changeType;
}
