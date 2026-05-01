package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 价格监控记录实体
 * 用于存储和管理价格异常监控记录
 * 对应数据库表：risk_price_monitor
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_price_monitor")
@Schema(description = "价格监控记录")
public class RiskPriceMonitor implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    @Schema(description = "商品 ID")
    private Integer productId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    @Schema(description = "商品名称")
    private String productName;

    /**
     * 当前价格
     */
    @TableField("current_price")
    @Schema(description = "当前价格")
    private BigDecimal currentPrice;

    /**
     * 基准价格
     */
    @TableField("baseline_price")
    @Schema(description = "基准价格")
    private BigDecimal baselinePrice;

    /**
     * 价格偏差率（%）
     */
    @TableField("price_deviation")
    @Schema(description = "价格偏差率（%）")
    private BigDecimal priceDeviation;

    /**
     * 异常类型
     */
    @TableField("abnormal_type")
    @Schema(description = "异常类型：too_low/too_high/price_fraud/flash_sale")
    private String abnormalType;

    /**
     * 异常级别
     */
    @TableField("abnormal_level")
    @Schema(description = "异常级别：low/medium/high/critical")
    private String abnormalLevel;

    /**
     * 触发规则
     */
    @TableField("trigger_rule")
    @Schema(description = "触发规则")
    private String triggerRule;

    /**
     * 是否自动拦截
     */
    @TableField("auto_blocked")
    @Schema(description = "是否自动拦截")
    private Boolean autoBlocked;

    /**
     * 拦截原因
     */
    @TableField("block_reason")
    @Schema(description = "拦截原因")
    private String blockReason;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 处理意见
     */
    @TableField("handle_opinion")
    @Schema(description = "处理意见")
    private String handleOpinion;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    @Schema(description = "处理结果：approved/adjusted/removed/ignored")
    private String handleResult;

    /**
     * 处理时间
     */
    @TableField("handled_at")
    @Schema(description = "处理时间")
    private LocalDateTime handledAt;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/processing/resolved/ignored")
    private String status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
