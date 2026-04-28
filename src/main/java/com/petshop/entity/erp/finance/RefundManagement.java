package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 退款管理表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_refund_management")
public class RefundManagement implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("refund_no")
    private String refundNo;

    @TableField("order_id")
    private Long orderId;

    @TableField("order_type")
    private Integer orderType;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("user_id")
    private Long userId;

    @TableField("refund_type")
    private Integer refundType;

    @TableField("refund_reason")
    private Integer refundReason;

    @TableField("refund_description")
    private String refundDescription;

    @TableField("refund_evidence")
    private String refundEvidence;

    @TableField("order_amount")
    private BigDecimal orderAmount;

    @TableField("apply_refund_amount")
    private BigDecimal applyRefundAmount;

    @TableField("shipping_amount")
    private BigDecimal shippingAmount;

    @TableField("actual_refund_amount")
    private BigDecimal actualRefundAmount;

    @TableField("refund_status")
    private Integer refundStatus;

    @TableField("apply_time")
    private LocalDateTime applyTime;

    @TableField("merchant_audit_time")
    private LocalDateTime merchantAuditTime;

    @TableField("merchant_audit_opinion")
    private Integer merchantAuditOpinion;

    @TableField("merchant_audit_remark")
    private String merchantAuditRemark;

    @TableField("platform_intervention")
    private Integer platformIntervention;

    @TableField("platform_opinion")
    private String platformOpinion;

    @TableField("platform_handle_time")
    private LocalDateTime platformHandleTime;

    @TableField("return_logistics_no")
    private String returnLogisticsNo;

    @TableField("return_logistics_company")
    private String returnLogisticsCompany;

    @TableField("return_time")
    private LocalDateTime returnTime;

    @TableField("receive_confirm_time")
    private LocalDateTime receiveConfirmTime;

    @TableField("refund_time")
    private LocalDateTime refundTime;

    @TableField("refund_method")
    private Integer refundMethod;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
