package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 分账规则 DTO
 * 定义订单金额的分账比例和分配规则
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DistributionRuleDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 分账规则 ID
     */
    private Integer id;

    /**
     * 规则名称
     */
    private String ruleName;

    /**
     * 规则类型 (PLATFORM_PERCENT/FLAT_FEE/TIERED)
     */
    private String ruleType;

    /**
     * 商家 ID (为空则适用于所有商家)
     */
    private Integer merchantId;

    /**
     * 商品/服务分类 ID (为空则适用于所有分类)
     */
    private Integer categoryId;

    /**
     * 订单类型 (APPOINTMENT/PRODUCT/MIXED)
     */
    private String orderType;

    /**
     * 平台抽成比例 (%)
     */
    private BigDecimal platformPercentage;

    /**
     * 固定费用
     */
    private BigDecimal flatFee;

    /**
     * 商家结算比例 (%)
     */
    private BigDecimal merchantPercentage;

    /**
     * 最低抽成金额
     */
    private BigDecimal minimumPlatformFee;

    /**
     * 最高抽成金额
     */
    private BigDecimal maximumPlatformFee;

    /**
     * 是否启用
     */
    private Boolean enabled;

    /**
     * 优先级 (数字越小优先级越高)
     */
    private Integer priority;

    /**
     * 生效时间
     */
    private LocalDateTime effectiveTime;

    /**
     * 失效时间
     */
    private LocalDateTime expireTime;

    /**
     * 规则描述
     */
    private String description;

    /**
     * 创建人 ID
     */
    private Integer creatorId;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
