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

    /**
     * 最高优惠金额
     */
    @TableField("max_discount_amount")
    private BigDecimal maxDiscountAmount;

    /**
     * 最低消费金额
     */
    @TableField("min_purchase_amount")
    private BigDecimal minPurchaseAmount;

    /**
     * 每人限用次数
     */
    @TableField("per_person_limit")
    private Integer perPersonLimit;

    /**
     * 总发放数量
     */
    @TableField("total_issue_count")
    private Integer totalIssueCount;

    /**
     * 已领取数量
     */
    @TableField("received_count")
    private Integer receivedCount;

    /**
     * 已使用数量
     */
    @TableField("used_count")
    private Integer usedCount;

    /**
     * 剩余数量
     */
    @TableField("remaining_count")
    private Integer remainingCount;

    /**
     * 开始时间
     */
    @TableField("start_time")
    private LocalDateTime startTime;

    /**
     * 结束时间
     */
    @TableField("end_time")
    private LocalDateTime endTime;

    /**
     * 可用时间段（JSON 格式）
     */
    @TableField("available_time_slots")
    private String availableTimeSlots;

    /**
     * 适用用户类型：all-全部/new-新客/old-老客/member-会员
     */
    @TableField("apply_user_type")
    private String applyUserType;

    /**
     * 适用会员等级
     */
    @TableField("apply_member_level")
    private String applyMemberLevel;

    /**
     * 是否可与其他优惠叠加
     */
    @TableField("is_stackable")
    private Boolean isStackable;

    /**
     * 优先级（数字越小优先级越高）
     */
    @TableField("priority")
    private Integer priority;

    /**
     * 优惠描述
     */
    @TableField("description")
    private String description;

    /**
     * 使用说明
     */
    @TableField("usage_instruction")
    private String usageInstruction;

    /**
     * 免责说明
     */
    @TableField("disclaimer")
    private String disclaimer;

    /**
     * 宣传图片
     */
    @TableField("promotion_images")
    private String promotionImages;

    /**
     * 创建人 ID
     */
    @TableField("creator_id")
    private Integer creatorId;

    /**
     * 创建人姓名
     */
    @TableField("creator_name")
    private String creatorName;

    /**
     * 审核人 ID
     */
    @TableField("approver_id")
    private Integer approverId;

    /**
     * 审核人姓名
     */
    @TableField("approver_name")
    private String approverName;

    /**
     * 审核时间
     */
    @TableField("approve_time")
    private LocalDateTime approveTime;

    /**
     * 发布时间
     */
    @TableField("publish_time")
    private LocalDateTime publishTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}