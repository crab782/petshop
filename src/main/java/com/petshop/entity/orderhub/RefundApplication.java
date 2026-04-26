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
@TableName("refund_application")
public class RefundApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("refund_no")
    private String refundNo;

    @TableField("order_id")
    private Integer orderId;

    @TableField("order_type")
    private String orderType;

    @TableField("order_no")
    private String orderNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("refund_type")
    private String refundType;

    @TableField("refund_reason")
    private String refundReason;

    @TableField("refund_description")
    private String refundDescription;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("evidence_images")
    private String evidenceImages;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("auditor_id")
    private Integer auditorId;

    @TableField("audit_remark")
    private String auditRemark;

    @TableField("refund_status")
    private String refundStatus;

    @TableField("refund_time")
    private LocalDateTime refundTime;

    @TableField("transaction_id")
    private String transactionId;

    @TableField("reject_reason")
    private String rejectReason;

    @TableField("cancel_time")
    private LocalDateTime cancelTime;

    @TableField("cancel_reason")
    private String cancelReason;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
