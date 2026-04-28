package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Schema(description = "优惠券创建请求")
public class CouponCreateRequest {

    @Schema(description = "优惠券名称", required = true)
    private String couponName;

    @Schema(description = "优惠券代码")
    private String couponCode;

    @Schema(description = "优惠券类型: full_reduction(满减), discount(折扣), cash(现金券)", required = true)
    private String couponType;

    @Schema(description = "折扣类型: percentage(百分比), fixed(固定金额)", required = true)
    private String discountType;

    @Schema(description = "折扣值", required = true)
    private BigDecimal discountValue;

    @Schema(description = "最低消费金额")
    private BigDecimal minPurchase;

    @Schema(description = "最大优惠金额")
    private BigDecimal maxDiscount;

    @Schema(description = "发放总量", required = true)
    private Integer totalQuantity;

    @Schema(description = "每人限领数量")
    private Integer perUserLimit;

    @Schema(description = "有效期开始日期", required = true)
    private LocalDate validFrom;

    @Schema(description = "有效期结束日期", required = true)
    private LocalDate validTo;

    @Schema(description = "适用范围: all(全部), service(服务), product(商品), merchant(指定商家)")
    private String applicableScope;

    @Schema(description = "适用ID列表，逗号分隔")
    private String applicableIds;

    @Schema(description = "商家ID，为空表示平台券")
    private Long merchantId;

    @Schema(description = "优惠券描述")
    private String description;
}
