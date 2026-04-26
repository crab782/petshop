package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺促销活动 DTO
 */
@Data
public class ShopPromotionDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 促销活动 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 活动名称
     */
    private String promotionName;

    /**
     * 活动类型：discount/full_reduction/coupon/package
     */
    private String promotionType;

    /**
     * 活动描述
     */
    private String description;

    /**
     * 活动图片 URL
     */
    private String promotionImage;

    /**
     * 折扣率（0-100）
     */
    private BigDecimal discountRate;

    /**
     * 满减金额
     */
    private BigDecimal reductionAmount;

    /**
     * 满减条件
     */
    private BigDecimal reductionCondition;

    /**
     * 优惠券 ID
     */
    private Integer couponId;

    /**
     * 套餐 ID
     */
    private Integer packageId;

    /**
     * 适用服务 ID 列表（逗号分隔）
     */
    private String applicableServices;

    /**
     * 适用商品 ID 列表（逗号分隔）
     */
    private String applicableProducts;

    /**
     * 每人限享次数
     */
    private Integer limitPerUser;

    /**
     * 总参与次数限制
     */
    private Integer totalLimit;

    /**
     * 已参与次数
     */
    private Integer participatedCount;

    /**
     * 开始时间
     */
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    private LocalDateTime endTime;

    /**
     * 活动状态：not_started/ongoing/ended
     */
    private String status;

    /**
     * 活动规则说明
     */
    private String ruleDescription;

    /**
     * 备注
     */
    private String remark;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
