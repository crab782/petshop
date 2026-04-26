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
@TableName("invoice_application")
public class InvoiceApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("invoice_no")
    private String invoiceNo;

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

    @TableField("invoice_type")
    private String invoiceType;

    @TableField("invoice_title")
    private String invoiceTitle;

    @TableField("taxpayer_id")
    private String taxpayerId;

    @TableField("invoice_amount")
    private BigDecimal invoiceAmount;

    @TableField("invoice_content")
    private String invoiceContent;

    @TableField("buyer_name")
    private String buyerName;

    @TableField("buyer_phone")
    private String buyerPhone;

    @TableField("buyer_email")
    private String buyerEmail;

    @TableField("buyer_address")
    private String buyerAddress;

    @TableField("buyer_bank")
    private String buyerBank;

    @TableField("buyer_bank_account")
    private String buyerBankAccount;

    @TableField("delivery_method")
    private String deliveryMethod;

    @TableField("delivery_address")
    private String deliveryAddress;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("auditor_id")
    private Integer auditorId;

    @TableField("audit_remark")
    private String auditRemark;

    @TableField("invoice_status")
    private String invoiceStatus;

    @TableField("invoice_code")
    private String invoiceCode;

    @TableField("invoice_url")
    private String invoiceUrl;

    @TableField("issue_time")
    private LocalDateTime issueTime;

    @TableField("reject_reason")
    private String rejectReason;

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
