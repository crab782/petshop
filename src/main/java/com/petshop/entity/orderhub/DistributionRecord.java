package com.petshop.entity.orderhub;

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

    @TableField("distribution_no")
    private String distributionNo;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_type")
    private String orderType;

    @TableField("order_amount")
    private BigDecimal orderAmount;

    @TableField("distributor_id")
    private Integer distributorId;

    @TableField("distributor_level")
    private Integer distributorLevel;

    @TableField("distributor_type")
    private String distributorType;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("commission_amount")
    private BigDecimal commissionAmount;

    @TableField("settlement_status")
    private String settlementStatus;

    @TableField("settlement_time")
    private LocalDateTime settlementTime;

    @TableField("payment_status")
    private String paymentStatus;

    @TableField("payment_time")
    private LocalDateTime paymentTime;

    @TableField("payment_method")
    private String paymentMethod;

    @TableField("payment_no")
    private String paymentNo;

    @TableField("reject_reason")
    private String rejectReason;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
