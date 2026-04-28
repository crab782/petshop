package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Schema(description = "优惠券使用请求")
public class CouponUseRequest {

    @Schema(description = "用户ID", required = true)
    private Long userId;

    @Schema(description = "订单ID", required = true)
    private Long orderId;

    @Schema(description = "订单金额", required = true)
    private BigDecimal orderAmount;

    @Schema(description = "订单类型: service(服务订单), product(商品订单)")
    private String orderType;

    @Schema(description = "商家ID")
    private Long merchantId;
}
