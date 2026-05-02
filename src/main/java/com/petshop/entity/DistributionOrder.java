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
@TableName("platform_distribution_order")
public class DistributionOrder implements Serializable {

    public String getStatus() {
        return this.commissionStatus;
    }

    public void setStatus(String status) {
        this.commissionStatus = status;
    }

    @TableField(exist = false)
    private Integer level;

    public Integer getLevel() {
        return this.distributorLevel;
    }

    public void setLevel(Integer level) {
        this.distributorLevel = level;
    }

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_type")
    private String orderType;

    @TableField("user_id")
    private Integer userId;

    @TableField("distributor_id")
    private Integer distributorId;

    @TableField("distributor_level")
    private Integer distributorLevel;

    @TableField("order_amount")
    private BigDecimal orderAmount;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("commission_amount")
    private BigDecimal commissionAmount;

    @TableField("commission_status")
    private String commissionStatus;

    @TableField("confirm_time")
    private LocalDateTime confirmTime;

    @TableField("payment_time")
    private LocalDateTime paymentTime;

    @TableField("settlement_time")
    private LocalDateTime settlementTime;

    @TableField("cancel_time")
    private LocalDateTime cancelTime;

    @TableField("cancel_reason")
    private String cancelReason;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
