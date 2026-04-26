package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 发票管理实体
 * 用于记录发票管理信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_invoice")
public class FinanceInvoice implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("invoice_number")
    private String invoiceNumber;

    @TableField("invoice_code")
    private String invoiceCode;

    @TableField("invoice_type")
    private String invoiceType;

    @TableField("invoice_status")
    private String invoiceStatus;

    @TableField("invoice_date")
    private LocalDateTime invoiceDate;

    @TableField("buyer_name")
    private String buyerName;

    @TableField("buyer_tax_number")
    private String buyerTaxNumber;

    @TableField("buyer_address")
    private String buyerAddress;

    @TableField("buyer_phone")
    private String buyerPhone;

    @TableField("buyer_bank")
    private String buyerBank;

    @TableField("buyer_bank_account")
    private String buyerBankAccount;

    @TableField("seller_name")
    private String sellerName;

    @TableField("seller_tax_number")
    private String sellerTaxNumber;

    @TableField("seller_address")
    private String sellerAddress;

    @TableField("seller_phone")
    private String sellerPhone;

    @TableField("seller_bank")
    private String sellerBank;

    @TableField("seller_bank_account")
    private String sellerBankAccount;

    @TableField("item_name")
    private String itemName;

    @TableField("specification")
    private String specification;

    @TableField("unit")
    private String unit;

    @TableField("quantity")
    private Integer quantity;

    @TableField("unit_price")
    private BigDecimal unitPrice;

    @TableField("amount")
    private BigDecimal amount;

    @TableField("tax_rate")
    private BigDecimal taxRate;

    @TableField("tax_amount")
    private BigDecimal taxAmount;

    @TableField("total_amount")
    private BigDecimal totalAmount;

    @TableField("total_amount_cn")
    private String totalAmountCn;

    @TableField("invoice_attachment")
    private String invoiceAttachment;

    @TableField("related_doc_type")
    private String relatedDocType;

    @TableField("related_doc_id")
    private Integer relatedDocId;

    @TableField("related_doc_number")
    private String relatedDocNumber;

    @TableField("applicant_id")
    private Integer applicantId;

    @TableField("applicant_name")
    private String applicantName;

    @TableField("apply_time")
    private LocalDateTime applyTime;

    @TableField("drawer_id")
    private Integer drawerId;

    @TableField("drawer_name")
    private String drawerName;

    @TableField("draw_time")
    private LocalDateTime drawTime;

    @TableField("reviewer_id")
    private Integer reviewerId;

    @TableField("reviewer_name")
    private String reviewerName;

    @TableField("review_time")
    private LocalDateTime reviewTime;

    @TableField("send_method")
    private String sendMethod;

    @TableField("send_time")
    private LocalDateTime sendTime;

    @TableField("receive_name")
    private String receiveName;

    @TableField("receive_phone")
    private String receivePhone;

    @TableField("receive_address")
    private String receiveAddress;

    @TableField("is_red_letter")
    private Boolean isRedLetter;

    @TableField("red_letter_reason")
    private String redLetterReason;

    @TableField("original_invoice_id")
    private Integer originalInvoiceId;

    @TableField("original_invoice_number")
    private String originalInvoiceNumber;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
