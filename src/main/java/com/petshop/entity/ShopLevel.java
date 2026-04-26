package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺等级表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_level")
public class ShopLevel implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 等级 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 店铺 ID
     */
    @TableField("shop_id")
    private Long shopId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 等级名称：如普通店铺、优质店铺、金牌店铺、钻石店铺
     */
    @TableField("level_name")
    private String levelName;

    /**
     * 等级编码：如 LEVEL_1, LEVEL_2, LEVEL_3
     */
    @TableField("level_code")
    private String levelCode;

    /**
     * 等级图标 URL
     */
    @TableField("level_icon")
    private String levelIcon;

    /**
     * 等级描述
     */
    @TableField("level_description")
    private String levelDescription;

    /**
     * 升级所需最低评分
     */
    @TableField("min_rating")
    private BigDecimal minRating;

    /**
     * 升级所需最低订单量
     */
    @TableField("min_orders")
    private Integer minOrders;

    /**
     * 升级所需最低营业额
     */
    @TableField("min_revenue")
    private BigDecimal minRevenue;

    /**
     * 当前等级
     */
    @TableField("current_level")
    private Integer currentLevel;

    /**
     * 等级有效期开始日期
     */
    @TableField("valid_from")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validFrom;

    /**
     * 等级有效期结束日期
     */
    @TableField("valid_to")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validTo;

    /**
     * 状态：0-无效，1-有效
     */
    @TableField("status")
    private Integer status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
