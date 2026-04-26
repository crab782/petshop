package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 优惠券 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponDTO {
    
    /**
     * 优惠券 ID
     */
    private Integer id;
    
    /**
     * 优惠券名称
     */
    @NotBlank(message = "优惠券名称不能为空")
    @Size(max = 100, message = "优惠券名称长度不能超过 100 个字符")
    private String name;
    
    /**
     * 优惠券类型：discount-折扣券，reduction-满减券，cash-代金券，shipping-运费券
     */
    @NotBlank(message = "优惠券类型不能为空")
    @Size(max = 20, message = "优惠券类型长度不能超过 20 个字符")
    private String type;
    
    /**
     * 优惠券面值/金额
     */
    @NotNull(message = "优惠券面值不能为空")
    @Min(value = 0, message = "优惠券面值不能小于 0")
    private BigDecimal value;
    
    /**
     * 折扣率（仅折扣券使用，0-100，例如 80 表示 8 折）
     */
    @Min(value = 0, message = "折扣率不能小于 0")
    @Min(value = 100, message = "折扣率不能大于 100")
    private Integer discountRate;
    
    /**
     * 使用门槛（满多少元可用，0 表示无门槛）
     */
    @Min(value = 0, message = "使用门槛不能小于 0")
    private BigDecimal minPurchaseAmount;
    
    /**
     * 最高抵扣金额（用于折扣券，0 表示不限制）
     */
    @Min(value = 0, message = "最高抵扣金额不能小于 0")
    private BigDecimal maxDiscountAmount;
    
    /**
     * 发放总量（0 表示不限制）
     */
    @Min(value = 0, message = "发放总量不能小于 0")
    private Integer totalCount;
    
    /**
     * 已领取数量
     */
    @Min(value = 0, message = "已领取数量不能小于 0")
    private Integer issuedCount;
    
    /**
     * 已使用数量
     */
    @Min(value = 0, message = "已使用数量不能小于 0")
    private Integer usedCount;
    
    /**
     * 每人限领数量（0 表示不限制）
     */
    @Min(value = 0, message = "每人限领数量不能小于 0")
    private Integer limitPerPerson;
    
    /**
     * 领取开始时间
     */
    private LocalDateTime receiveStartTime;
    
    /**
     * 领取结束时间
     */
    private LocalDateTime receiveEndTime;
    
    /**
     * 使用开始时间
     */
    private LocalDateTime validStartTime;
    
    /**
     * 使用结束时间
     */
    private LocalDateTime validEndTime;
    
    /**
     * 固定有效天数（从领取之日起计算）
     */
    @Min(value = 0, message = "有效天数不能小于 0")
    private Integer validDays;
    
    /**
     * 适用商品/服务 ID 列表（JSON 格式或逗号分隔，空表示通用）
     */
    @Size(max = 2000, message = "适用商品/服务列表长度不能超过 2000 个字符")
    private String applicableItems;
    
    /**
     * 适用商家 ID 列表（JSON 格式或逗号分隔，空表示通用）
     */
    @Size(max = 2000, message = "适用商家列表长度不能超过 2000 个字符")
    private String applicableMerchants;
    
    /**
     * 优惠券状态：pending-未开始，ongoing-进行中，ended-已结束，cancelled-已取消
     */
    @Size(max = 20, message = "优惠券状态长度不能超过 20 个字符")
    private String status;
    
    /**
     * 优惠券说明
     */
    @Size(max = 500, message = "优惠券说明长度不能超过 500 个字符")
    private String description;
    
    /**
     * 使用规则
     */
    @Size(max = 1000, message = "使用规则长度不能超过 1000 个字符")
    private String rules;
    
    /**
     * 优惠券背景图
     */
    @Size(max = 255, message = "优惠券背景图 URL 长度不能超过 255 个字符")
    private String backgroundImage;
    
    /**
     * 关联活动 ID
     */
    private Integer campaignId;
    
    /**
     * 排序（数字越大越靠前）
     */
    @Min(value = 0, message = "排序值不能小于 0")
    private Integer sort;
    
    /**
     * 创建人 ID
     */
    private Integer creatorId;
    
    /**
     * 创建人名称
     */
    @Size(max = 50, message = "创建人名称长度不能超过 50 个字符")
    private String creatorName;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
