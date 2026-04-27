package com.petshop.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;

/**
 * 购买保险请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseInsuranceRequest {

    @NotNull(message = "用户 ID 不能为空")
    private Integer userId;

    @NotNull(message = "宠物 ID 不能为空")
    private Integer petId;

    @NotNull(message = "保险产品 ID 不能为空")
    private Integer productId;

    private Integer merchantId;

    private Integer orderId;

    @NotNull(message = "保额不能为空")
    @Min(value = 0, message = "保额不能为负数")
    private BigDecimal coverageAmount;

    @NotNull(message = "保费不能为空")
    @Min(value = 0, message = "保费不能为负数")
    private BigDecimal premium;
}
