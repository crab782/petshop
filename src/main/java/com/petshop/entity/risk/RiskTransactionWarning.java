package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 交易预警记录实体
 * 用于记录交易预警信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_transaction_warning")
@Schema(description = "交易预警记录")
public class RiskTransactionWarning implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 交易 ID
     */
    @TableField("transaction_id")
    @Schema(description = "交易 ID")
    private String transactionId;

    /**
     * 预警类型
     */
    @TableField("warning_type")
    @Schema(description = "预警类型：amount/frequency/time/location/behavior")
    private String warningType;

    /**
     * 预警级别
     */
    @TableField("warning_level")
    @Schema(description = "预警级别：low/medium/high/critical")
    private String warningLevel;

    /**
     * 触发规则
     */
    @TableField("trigger_rule")
    @Schema(description = "触发规则")
    private String triggerRule;

    /**
     * 触发值
     */
    @TableField("trigger_value")
    @Schema(description = "触发值")
    private BigDecimal triggerValue;

    /**
     * 阈值
     */
    @TableField("threshold")
    @Schema(description = "阈值")
    private BigDecimal threshold;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：active/handled/expired/cancelled")
    private String status;

    /**
     * 是否已通知
     */
    @TableField("notified")
    @Schema(description = "是否已通知")
    private Boolean notified;

    /**
     * 通知时间
     */
    @TableField("notified_at")
    @Schema(description = "通知时间")
    private LocalDateTime notifiedAt;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
