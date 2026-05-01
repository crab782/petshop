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
 * 商品价格监控表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("product_price_monitor")
public class ProductPriceMonitor implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 监控 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Long productId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 原价
     */
    @TableField("original_price")
    private BigDecimal originalPrice;

    /**
     * 当前价格
     */
    @TableField("current_price")
    private BigDecimal currentPrice;

    /**
     * 最低价格
     */
    @TableField("min_price")
    private BigDecimal minPrice;

    /**
     * 最高价格
     */
    @TableField("max_price")
    private BigDecimal maxPrice;

    /**
     * 平均价格
     */
    @TableField("avg_price")
    private BigDecimal avgPrice;

    /**
     * 价格波动幅度（百分比）
     */
    @TableField("fluctuation_rate")
    private BigDecimal fluctuationRate;

    /**
     * 预警阈值（百分比）
     */
    @TableField("warning_threshold")
    private BigDecimal warningThreshold;

    /**
     * 是否触发预警：0-否，1-是
     */
    @TableField("is_warning")
    private Integer isWarning;

    /**
     * 预警类型：0-无，1-价格过高，2-价格过低，3-波动过大
     */
    @TableField("warning_type")
    private Integer warningType;

    /**
     * 预警时间
     */
    @TableField("warning_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime warningTime;

    /**
     * 处理状态：0-未处理，1-处理中，2-已处理
     */
    @TableField("handle_status")
    private Integer handleStatus;

    /**
     * 处理备注
     */
    @TableField("handle_remark")
    private String handleRemark;

    /**
     * 监控开始时间
     */
    @TableField("monitor_start")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime monitorStart;

    /**
     * 监控结束时间
     */
    @TableField("monitor_end")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime monitorEnd;

    /**
     * 记录时间
     */
    @TableField("record_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime recordTime;

    /**
     * 旧价格
     */
    @TableField("old_price")
    private Double oldPrice;

    /**
     * 新价格
     */
    @TableField("new_price")
    private Double newPrice;

    /**
     * 价格变化
     */
    @TableField("price_change")
    private double priceChange;

    /**
     * 变化率
     */
    @TableField("change_rate")
    private double changeRate;

    /**
     * 变化原因
     */
    @TableField("change_reason")
    private String changeReason;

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
