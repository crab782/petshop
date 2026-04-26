package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 恶意订单记录实体
 * 用于记录恶意订单行为
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_malicious_order")
@Schema(description = "恶意订单记录")
public class RiskMaliciousOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 订单 ID
     */
    @TableField("order_id")
    @Schema(description = "订单 ID")
    private String orderId;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 行为类型
     */
    @TableField("behavior_type")
    @Schema(description = "行为类型：frequent_cancel/malicious_complaint/chargeback/abnormal_refund/threat")
    private String behaviorType;

    /**
     * 行为频次
     */
    @TableField("frequency")
    @Schema(description = "行为频次")
    private Integer frequency;

    /**
     * 是否列入黑名单
     */
    @TableField("blacklisted")
    @Schema(description = "是否列入黑名单")
    private Boolean blacklisted;

    /**
     * 原因
     */
    @TableField("reason")
    @Schema(description = "原因")
    private String reason;

    /**
     * 证据
     */
    @TableField("evidence")
    @Schema(description = "证据（JSON 格式）")
    private String evidence;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/confirmed/rejected/appealed")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
