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
 * 发票实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("finance_invoice")
public class Invoice implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 发票 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 发票申请编号
     */
    @TableField("invoice_apply_no")
    private String invoiceApplyNo;

    /**
     * 发票代码
     */
    @TableField("invoice_code")
    private String invoiceCode;

    /**
     * 发票号码
     */
    @TableField("invoice_no")
    private String invoiceNo;

    /**
     * 发票类型：ordinary-普通发票/special-增值税专用发票/electronic-电子发票
     */
    @TableField("invoice_type")
    private String invoiceType;

    /**
     * 开票状态：pending-待开票/processing-开票中/issued-已开票/cancelled-已作废/red_flushed-已红冲
     */
    @TableField("invoice_status")
    private String invoiceStatus;

    /**
     * 申请类型：user-用户申请/merchant-商家申请/platform-平台开票
     */
    @TableField("apply_type")
    private String applyType;

    /**
     * 申请人 ID
     */
    @TableField("applicant_id")
    private Integer applicantId;

    /**
     * 申请人名称
     */
    @TableField("applicant_name")
    private String applicantName;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime applyTime;

    /**
     * 购方名称
     */
    @TableField("buyer_name")
    private String buyerName;

    /**
     * 购方纳税人识别号
     */
    @TableField("buyer_tax_id")
    private String buyerTaxId;

    /**
     * 购方地址
     */
    @TableField("buyer_address")
    private String buyerAddress;

    /**
     * 购方电话
     */
    @TableField("buyer_phone")
    private String buyerPhone;

    /**
     * 购方开户行
     */
    @TableField("buyer_bank")
    private String buyerBank;

    /**
     * 购方银行账号
     */
    @TableField("buyer_bank_account")
    private String buyerBankAccount;

    /**
     * 销方名称
     */
    @TableField("seller_name")
    private String sellerName;

    /**
     * 销方纳税人识别号
     */
    @TableField("seller_tax_id")
    private String sellerTaxId;

    /**
     * 销方地址
     */
    @TableField("seller_address")
    private String sellerAddress;

    /**
     * 销方电话
     */
    @TableField("seller_phone")
    private String sellerPhone;

    /**
     * 销方开户行
     */
    @TableField("seller_bank")
    private String sellerBank;

    /**
     * 销方银行账号
     */
    @TableField("seller_bank_account")
    private String sellerBankAccount;

    /**
     * 开票项目名称
     */
    @TableField("item_name")
    private String itemName;

    /**
     * 规格型号
     */
    @TableField("specification")
    private String specification;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 单价
     */
    @TableField("unit_price")
    private BigDecimal unitPrice;

    /**
     * 金额
     */
    @TableField("amount")
    private BigDecimal amount;

    /**
     * 税率（百分比）
     */
    @TableField("tax_rate")
    private BigDecimal taxRate;

    /**
     * 税额
     */
    @TableField("tax_amount")
    private BigDecimal taxAmount;

    /**
     * 价税合计
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 价税合计（大写）
     */
    @TableField("total_amount_cn")
    private String totalAmountCn;

    /**
     * 关联业务类型：order-订单/settlement-结算/other-其他
     */
    @TableField("related_type")
    private String relatedType;

    /**
     * 关联业务 ID
     */
    @TableField("related_id")
    private Long relatedId;

    /**
     * 关联业务编号
     */
    @TableField("related_no")
    private String relatedNo;

    /**
     * 开票人 ID
     */
    @TableField("drawer_id")
    private Integer drawerId;

    /**
     * 开票人姓名
     */
    @TableField("drawer_name")
    private String drawerName;

    /**
     * 开票时间
     */
    @TableField("issue_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime issueTime;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Integer auditorId;

    /**
     * 审核人姓名
     */
    @TableField("auditor_name")
    private String auditorName;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 发票附件
     */
    @TableField("invoice_attachment")
    private String invoiceAttachment;

    /**
     * 发票图片 URL
     */
    @TableField("invoice_image")
    private String invoiceImage;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
