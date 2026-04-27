package com.petshop.entity.finance;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 结算明细实体类
 * 用于记录结算单的详细明细
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("settlement_detail")
public class SettlementDetail implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("settlement_id")
    private Long settlementId;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("order_type")
    private String orderType;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_no")
    private String orderNo;

    @TableField("order_amount")
    private BigDecimal orderAmount;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("commission_amount")
    private BigDecimal commissionAmount;

    @TableField("service_fee_rate")
    private BigDecimal serviceFeeRate;

    @TableField("service_fee_amount")
    private BigDecimal serviceFeeAmount;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("settlement_amount")
    private BigDecimal settlementAmount;

    @TableField("order_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime orderTime;

    @TableField("complete_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime completeTime;

    @TableField("status")
    private String status;

    @TableField("remark")
    private String remark;

    @TableField("created_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
