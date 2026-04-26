package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销售优惠实体
 * 用于记录销售优惠活动和折扣信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_sales_discount")
public class SalesDiscount implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 优惠 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 优惠类型：discount-折扣/reduction-满减/coupon-优惠券/points-积分/gift-赠品
     */
    @TableField("discount_type")
    private String discountType;

    /**
     * 优惠名称
     */
    @TableField("discount_name")
    private String discountName;

    /**
     * 优惠状态：draft-草稿/pending-待发布/ongoing-进行中/suspended-暂停/expired-已过期/terminated-已终止
     */
    @TableField("status")
    private String status;

    /**
     * 适用范围：all-全部/product-指定商品/category-指定分类/brand-指定品牌
     */
    @TableField("apply_scope")
    private String applyScope;

    /**
     * 适用商品 ID 列表（JSON 格式）
     */
    @TableField("apply_product_ids")
    private String applyProductIds;

    /**
     * 适用分类 ID 列表（JSON 格式）
     */
    @TableField("apply_category_ids")
    private String applyCategoryIds;

    /**
     * 适用品牌列表（JSON 格式）
     */
    @TableField("apply_brands")
    private String applyBrands;

    /**
     * 优惠规则（JSON 格式存储详细规则）
     */
    @TableField("discount_rule")
    private String discountRule;

    /**
     * 折扣率（0-100，如 80 表示 8 折）
     */
    @TableField("discount_rate")
    private Integer discountRate;

    /**
     * 满减条件金额
     */
    @TableField("reduction_condition")
    private BigDecimal reductionCondition;

    /**
     * 满减金额
     */
    @TableField("reduction_amount")
    private BigDecimal reductionAmount;