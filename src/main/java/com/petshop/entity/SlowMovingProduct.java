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
 * 滞销品表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("slow_moving_product")
public class SlowMovingProduct implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 滞销品 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Long productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 商品规格
     */
    @TableField("product_spec")
    private String productSpec;

    /**
     * 商品分类
     */
    @TableField("product_category")
    private String productCategory;

    /**
     * 当前库存
     */
    @TableField("current_stock")
    private Integer currentStock;

    /**
     * 库存成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 销售单价
     */
    @TableField("sale_price")
    private BigDecimal salePrice;

    /**
     * 库存总成本
     */
    @TableField("total_cost")
    private BigDecimal totalCost;

    /**
     * 库存总价值
     */
    @TableField("total_value")
    private BigDecimal totalValue;

    /**
     * 首次入库日期
     */
    @TableField("first_inbound_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime firstInboundDate;

    /**
     * 最后销售日期
     */
    @TableField("last_sale_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime lastSaleDate;

    /**
     * 滞销天数
     */
    @TableField("slow_moving_days")
    private Integer slowMovingDays;

    /**
     * 滞销阈值（天）
     */
    @TableField("slow_moving_threshold")
    private Integer slowMovingThreshold;

    /**
     * 30 天销量
     */
    @TableField("sales_30days")
    private Integer sales30days;

    /**
     * 60 天销量
     */
    @TableField("sales_60days")
    private Integer sales60days;

    /**
     * 90 天销量
     */
    @TableField("sales_90days")
    private Integer sales90days;

    /**
     * 日均销量
     */
    @TableField("avg_daily_sales")
    private BigDecimal avgDailySales;

    /**
     * 预计消化天数
     */
    @TableField("estimated_clear_days")
    private Integer estimatedClearDays;

    /**
     * 滞销等级：1-轻度滞销，2-中度滞销，3-严重滞销
     */
    @TableField("slow_moving_level")
    private Integer slowMovingLevel;

    /**
     * 滞销原因：1-季节性商品，2-过季商品，3-质量问题，4-价格过高，5-其他
     */
    @TableField("slow_moving_reason")
    private Integer slowMovingReason;

    /**
     * 处理建议：1-降价促销，2-捆绑销售，3-退货，4-报损，5-继续观察
     */
    @TableField("handle_suggestion")
    private Integer handleSuggestion;

    /**
     * 处理措施
     */
    @TableField("handle_measure")
    private String handleMeasure;

    /**
     * 处理状态：0-未处理，1-处理中，2-已处理，3-已清除
     */
    @TableField("handle_status")
    private Integer handleStatus;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Long handlerId;

    /**
     * 处理人姓名
     */
    @TableField("handler_name")
    private String handlerName;

    /**
     * 处理时间
     */
    @TableField("handle_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime handleTime;

    /**
     * 处理备注
     */
    @TableField("handle_remark")
    private String handleRemark;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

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
