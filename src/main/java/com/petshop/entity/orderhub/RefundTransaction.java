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
@TableName("refund_transaction")
public class RefundTransaction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("refund_no")
    private String refundNo;

    @TableField("transaction_no")
    private String transactionNo;

    @TableField("refund_application_id")
    private Integer refundApplicationId;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_type")
    private String orderType;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("handling_fee")
    private BigDecimal handlingFee;

    @TableField("actual_refund")
    private BigDecimal actualRefund;

    @TableField("pay_method")
    private String payMethod;

    @TableField("refund_channel")
    private String refundChannel;

    @TableField("transaction_id")
    private String transactionId;

    @TableField("refund_status")
    private String refundStatus;

    @TableField("refund_time")
    private LocalDateTime refundTime;

    @TableField("fail_reason")
    private String failReason;

    @TableField("remark")
    private String remark;

    @TableField("operator_id")
    private Integer operatorId;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
