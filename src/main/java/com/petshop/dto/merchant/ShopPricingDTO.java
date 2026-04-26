package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺定价规则 DTO
 */
@Data
public class ShopPricingDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 定价规则 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 规则名称
     */
    private String ruleName;

    /**
     * 适用对象类型：service/product/all
     */
    private String targetType;

    /**
     * 适用对象 ID 列表（逗号分隔）
     */
    private String targetIds;

    /**
     * 定价类型：fixed/discount/tiered
     */
    private String pricingType;

    /**
     * 固定价格
     */
    private BigDecimal fixedPrice;

    /**
     * 折扣率（0-100）
     */
    private BigDecimal discountRate;

    /**
     * 阶梯价格（JSON 格式）
     */
    private String tieredPricing;

    /**
     * 最低价格
     */
    private BigDecimal minPrice;

    /**
     * 最高价格
     */
    private BigDecimal maxPrice;

    /**
     * 会员等级（0 表示所有会员）
     */
    private Integer memberLevel;

    /**
     * 生效时间
     */
    private LocalDateTime effectiveTime;

    /**
     * 失效时间
     */
    private LocalDateTime expiryTime;

    /**
     * 规则状态：active/inactive
     */
    private String status;

    /**
     * 优先级（数字越大优先级越高）
     */
    private Integer priority;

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
