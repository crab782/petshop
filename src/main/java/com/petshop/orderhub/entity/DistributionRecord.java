package com.petshop.orderhub.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 分账记录实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("distribution_record")
public class DistributionRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_id")
    private Integer orderId;

    @TableField("rule_id")
    private Integer ruleId;

    @TableField("platform_amount")
    private BigDecimal platformAmount;

    @TableField("merchant_amount")
    private BigDecimal merchantAmount;

    @TableField("other_amounts")
    private String otherAmounts;

    @TableField("status")
    private String status;

    @TableField("distributed_at")
    private LocalDateTime distributedAt;

    @TableField("failure_reason")
    private String failureReason;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
