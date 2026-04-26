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
@TableName("invoice")
public class Invoice implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("invoice_code")
    private String invoiceCode;

    @TableField("invoice_no")
    private String invoiceNo;

    @TableField("unique_invoice_no")
    private String uniqueInvoiceNo;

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

    @TableField("tax_amount")
    private BigDecimal taxAmount;

    @TableField("without_tax_amount")
    private BigDecimal withoutTaxAmount;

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

    @TableField("seller_name")
    private String sellerName;

    @TableField("seller_taxpayer_id")
    private String sellerTaxpayerId;

    @TableField("seller_address")
    private String sellerAddress;

    @TableField("seller_phone")
    private String sellerPhone;

    @TableField("seller_bank")
    private String sellerBank;

    @TableField("seller_bank_account")
    private String sellerBankAccount;

    @TableField("issue_status")
    private String issueStatus;

    @TableField("issue_time")
    private LocalDateTime issueTime;

    @TableField("invoice_url")
    private String invoiceUrl;

    @TableField("pdf_url")
    private String pdfUrl;

    @TableField("red_letter_status")
    private String redLetterStatus;

    @TableField("red_letter_reason")
    private String redLetterReason;

    @TableField("red_letter_time")
    private LocalDateTime redLetterTime;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}