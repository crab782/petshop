package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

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

    @TableField("order_type")
    private String orderType;

    @TableField("order_amount")
    private BigDecimal orderAmount;

    @TableField("rule_id")
    private Integer ruleId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("platform_amount")
    private BigDecimal platformAmount;

    @TableField("merchant_amount")
    private BigDecimal merchantAmount;

    @TableField("distributor_amount")
    private BigDecimal distributorAmount;

    @TableField("distributor_id")
    private Integer distributorId;

    @TableField("distributor_level")
    private Integer distributorLevel;

    @TableField("other_amounts")
    private String otherAmounts;

    @TableField("handling_fee")
    private BigDecimal handlingFee;

    @TableField("total_distributed")
    private BigDecimal totalDistributed;

    @TableField("status")
    private String status;

    @TableField("distributed_at")
    private LocalDateTime distributedAt;

    @TableField("failure_reason")
    private String failureReason;

    @TableField("retry_count")
    private Integer retryCount;

    @TableField("last_retry_at")
    private LocalDateTime lastRetryAt;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
