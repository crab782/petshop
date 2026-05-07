package com.petshop.merchant.lifecycle.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;

/**
 * 信用调整请求 DTO
 * 
 * 用于手动调整商户信用评分的请求参数。
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Schema(description = "信用调整请求参数")
public class CreditAdjustRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "商户 ID", required = true)
    @NotNull(message = "商户 ID 不能为空")
    private Long merchantId;

    @Schema(description = "调整分数（正数加分，负数扣分）", required = true)
    @NotNull(message = "调整分数不能为空")
    private Integer adjustScore;

    @Schema(description = "调整原因", required = true)
    @NotBlank(message = "调整原因不能为空")
    private String adjustReason;

    @Schema(description = "审批人 ID")
    private Long approverId;

    @Schema(description = "审批备注")
    private String approvalRemark;
}
