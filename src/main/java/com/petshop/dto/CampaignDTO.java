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
 * 营销活动 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampaignDTO {
    
    /**
     * 活动 ID
     */
    private Integer id;
    
    /**
     * 活动名称
     */
    @NotBlank(message = "活动名称不能为空")
    @Size(max = 100, message = "活动名称长度不能超过 100 个字符")
    private String name;
    
    /**
     * 活动类型：discount-折扣，fullReduction-满减，coupon-优惠券，points-积分，gift-赠品，groupbuy-团购，seckill-秒杀
     */
    @NotBlank(message = "活动类型不能为空")
    @Size(max = 20, message = "活动类型长度不能超过 20 个字符")
    private String type;
    
    /**
     * 活动封面图
     */
    @Size(max = 255, message = "活动封面图 URL 长度不能超过 255 个字符")
    private String coverImage;
    
    /**
     * 活动描述
     */
    @Size(max = 500, message = "活动描述长度不能超过 500 个字符")
    private String description;
    
    /**
     * 活动详细内容（HTML）
     */
    private String content;
    
    /**
     * 开始时间
     */
    @NotNull(message = "活动开始时间不能为空")
    private LocalDateTime startTime;
    
    /**
     * 结束时间
     */
    @NotNull(message = "活动结束时间不能为空")
    private LocalDateTime endTime;
    
    /**
     * 活动状态：pending-未开始，ongoing-进行中，ended-已结束，cancelled-已取消
     */
    @Size(max = 20, message = "活动状态长度不能超过 20 个字符")
    private String status;
    
    /**
     * 参与人数
     */
    @Min(value = 0, message = "参与人数不能小于 0")
    private Integer participantCount;
    
    /**
     * 目标参与人数（用于团购、秒杀等活动）
     */
    @Min(value = 0, message = "目标参与人数不能小于 0")
    private Integer targetParticipantCount;
    
    /**
     * 活动预算
     */
    @Min(value = 0, message = "活动预算不能小于 0")
    private BigDecimal budget;
    
    /**
     * 已使用预算
     */
    @Min(value = 0, message = "已使用预算不能小于 0")
    private BigDecimal usedBudget;
    
    /**
     * 折扣率（0-100，例如 80 表示 8 折）
     */
    @Min(value = 0, message = "折扣率不能小于 0")
    @Min(value = 100, message = "折扣率不能大于 100")
    private Integer discountRate;
    
    /**
     * 满减条件（满多少元）
     */
    @Min(value = 0, message = "满减条件不能小于 0")
    private BigDecimal minPurchaseAmount;
    
    /**
     * 满减金额（减多少元）
     */
    @Min(value = 0, message = "满减金额不能小于 0")
    private BigDecimal reductionAmount;
    
    /**
     * 活动规则说明
     */
    @Size(max = 1000, message = "活动规则说明长度不能超过 1000 个字符")
    private String rules;
    
    /**
     * 适用商品/服务 ID 列表（JSON 格式或逗号分隔）
     */
    @Size(max = 2000, message = "适用商品/服务列表长度不能超过 2000 个字符")
    private String applicableItems;
    
    /**
     * 排除商品/服务 ID 列表（JSON 格式或逗号分隔）
     */
    @Size(max = 2000, message = "排除商品/服务列表长度不能超过 2000 个字符")
    private String excludedItems;
    
    /**
     * 每人参与次数限制（0 表示不限制）
     */
    @Min(value = 0, message = "每人参与次数限制不能小于 0")
    private Integer maxParticipationPerPerson;
    
    /**
     * 活动标签
     */
    @Size(max = 100, message = "活动标签长度不能超过 100 个字符")
    private String tags;
    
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
