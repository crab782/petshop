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
 * 交易风险记录实体
 * 用于记录交易过程中的各类风险事件
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_transaction_record")
@Schema(description = "交易风险记录")
public class RiskTransactionRecord implements Serializable {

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
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    /**
     * 风险类型：fraud/洗钱/套现/异常交易
     */
    @TableField("risk_type")
    @Schema(description = "风险类型：fraud/洗钱/套现/异常交易")
    private String riskType;

    /**
     * 风险等级
     */
    @TableField("risk_level")
    @Schema(description = "风险等级：low/medium/high/critical")
    private String riskLevel;

    /**
     * 风险评分（0-100）
     */
    @TableField("risk_score")
    @Schema(description = "风险评分（0-100）")
    private BigDecimal riskScore;

    /**
     * 风险描述
     */
    @TableField("description")
    @Schema(description = "风险描述")
    private String description;

    /**
     * 证据数据（JSON 格式）
     */
    @TableField("evidence")
    @Schema(description = "证据数据（JSON 格式）")
    private String evidence;

    /**
     * 处理状态
     */
    @TableField("status")
    @Schema(description = "处理状态：pending/processing/resolved/ignored")
    private String status;

    /**
     * 处理人 ID（管理员）
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID（管理员）")
    private Integer handlerId;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    @Schema(description = "处理结果")
    private String handleResult;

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
