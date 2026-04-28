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
 * 交易风险实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_transaction")
@Schema(description = "交易风险")
public class RiskTransaction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("transaction_id")
    @Schema(description = "交易 ID")
    private String transactionId;

    @TableField("order_id")
    @Schema(description = "订单 ID")
    private Long orderId;

    @TableField("order_no")
    @Schema(description = "订单编号")
    private String orderNo;

    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Long userId;

    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Long merchantId;

    @TableField("risk_type")
    @Schema(description = "风险类型：brush/恶意订单/异常交易/欺诈")
    private String riskType;

    @TableField("risk_level")
    @Schema(description = "风险等级：low/medium/high/critical")
    private String riskLevel;

    @TableField("risk_score")
    @Schema(description = "风险评分（0-100）")
    private BigDecimal riskScore;

    @TableField("transaction_amount")
    @Schema(description = "交易金额")
    private BigDecimal transactionAmount;

    @TableField("description")
    @Schema(description = "风险描述")
    private String description;

    @TableField("evidence")
    @Schema(description = "证据数据（JSON 格式）")
    private String evidence;

    @TableField("handle_status")
    @Schema(description = "处理状态：pending/processing/resolved/ignored")
    private String handleStatus;

    @TableField("handle_type")
    @Schema(description = "处理方式：normal/freeze/cancel/warning")
    private String handleType;

    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Long handlerId;

    @TableField("handle_result")
    @Schema(description = "处理结果")
    private String handleResult;

    @TableField("handle_remark")
    @Schema(description = "处理备注")
    private String handleRemark;

    @TableField("handle_time")
    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
