package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * 订单预览 DTO
 * 用于下单前展示订单详情和费用明细
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderPreviewDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单项列表
     */
    private List<OrderPreviewItemDTO> items;

    /**
     * 商品/服务总金额
     */
    private BigDecimal itemTotal;

    /**
     * 运费
     */
    private BigDecimal shippingFee;

    /**
     * 折扣金额
     */
    private BigDecimal discount;

    /**
     * 优惠券抵扣
     */
    private BigDecimal couponDiscount;

    /**
     * 积分抵扣
     */
    private BigDecimal pointsDiscount;

    /**
     * 额外费用
     */
    private BigDecimal extraFee;

    /**
     * 应付总金额
     */
    private BigDecimal totalAmount;

    /**
     * 是否包含活体宠物
     */
    private Boolean hasLivePet;

    /**
     * 推荐的配送方式
     */
    private String recommendedDeliveryMethod;

    /**
     * 可用的配送方式列表
     */
    private List<String> availableDeliveryMethods;

    /**
     * 是否需要处方
     */
    private Boolean hasPrescriptionRequired;

    /**
     * 是否有区域限制
     */
    private Boolean hasRegionalRestriction;

    /**
     * 区域限制说明
     */
    private List<String> restrictions;

    /**
     * 是否需要发票
     */
    private Boolean needsInvoice;

    /**
     * 费用明细说明
     */
    private String feeDescription;
}
