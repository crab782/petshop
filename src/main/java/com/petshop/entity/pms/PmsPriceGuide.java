package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 价格指导实体
 * 用于管理服务价格指导体系
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_price_guide")
@Schema(description = "价格指导实体")
public class PmsPriceGuide implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "价格指导 ID")
    private Integer id;

    @TableField("service_item_id")
    @Schema(description = "服务项 ID")
    private Integer serviceItemId;

    @TableField("service_category_id")
    @Schema(description = "服务分类 ID")
    private Integer serviceCategoryId;

    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    @TableField("price_type")
    @Schema(description = "价格类型：market-市场价，member-会员价，package-套餐价")
    private String priceType;

    @TableField("min_price")
    @Schema(description = "最低指导价")
    private BigDecimal minPrice;

    @TableField("max_price")
    @Schema(description = "最高指导价")
    private BigDecimal maxPrice;

    @TableField("recommended_price")
    @Schema(description = "推荐价格")
    private BigDecimal recommendedPrice;

    @TableField("discount_rate")
    @Schema(description = "折扣率")
    private BigDecimal discountRate;

    @TableField("guide_price")
    @Schema(description = "指导价")
    private BigDecimal guidePrice;

    @TableField("description")
    @Schema(description = "描述")
    private String description;

    @TableField("sort")
    @Schema(description = "排序")
    private Integer sort;

    @TableField("market_level")
    @Schema(description = "市场级别")
    private Integer marketLevel;

    @TableField("region")
    @Schema(description = "适用区域")
    private String region;

    @TableField("effective_date")
    @Schema(description = "生效日期")
    private LocalDateTime effectiveDate;

    @TableField("expiry_date")
    @Schema(description = "失效日期")
    private LocalDateTime expiryDate;

    @TableField("status")
    @Schema(description = "状态：1-启用，0-禁用")
    private Integer status = 1;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
