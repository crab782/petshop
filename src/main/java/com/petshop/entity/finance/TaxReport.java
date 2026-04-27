package com.petshop.entity.finance;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 税务报表实体类
 * 用于记录平台和商家的税务报表信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("tax_report")
public class TaxReport implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("report_no")
    private String reportNo;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("report_type")
    private String reportType;

    @TableField("tax_type")
    private String taxType;

    @TableField("report_period_start")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate reportPeriodStart;

    @TableField("report_period_end")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate reportPeriodEnd;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("total_taxable_amount")
    private BigDecimal totalTaxableAmount;

    @TableField("tax_rate")
    private BigDecimal taxRate;

    @TableField("tax_amount")
    private BigDecimal taxAmount;

    @TableField("deductible_amount")
    private BigDecimal deductibleAmount;

    @TableField("actual_tax_amount")
    private BigDecimal actualTaxAmount;

    @TableField("paid_tax_amount")
    private BigDecimal paidTaxAmount;

    @TableField("unpaid_tax_amount")
    private BigDecimal unpaidTaxAmount;

    @TableField("tax_authority")
    private String taxAuthority;

    @TableField("tax_declaration_no")
    private String taxDeclarationNo;

    @TableField("status")
    private String status;

    @TableField("submitted_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime submittedAt;

    @TableField("approved_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime approvedAt;

    @TableField("paid_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime paidAt;

    @TableField("approver_id")
    private Long approverId;

    @TableField("attachment_urls")
    private String attachmentUrls;

    @TableField("remark")
    private String remark;

    @TableField("is_deleted")
    private Boolean isDeleted;

    @TableField("created_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
