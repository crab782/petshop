package com.petshop.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户贷款申请实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_loan_application")
public class MerchantLoanApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("application_no")
    private String applicationNo;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("product_id")
    private Integer productId;

    @TableField("apply_amount")
    private BigDecimal applyAmount;

    @TableField("apply_period")
    private Integer applyPeriod;

    @TableField("annual_revenue")
    private BigDecimal annualRevenue;

    @TableField("monthly_avg_revenue")
    private BigDecimal monthlyAvgRevenue;

    @TableField("credit_score")
    private Integer creditScore;

    @TableField("approved_amount")
    private BigDecimal approvedAmount;

    @TableField("approved_period")
    private Integer approvedPeriod;

    @TableField("interest_rate")
    private BigDecimal interestRate;

    @TableField("status")
    private String status;

    @TableField("submitted_at")
    private LocalDateTime submittedAt;

    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    @TableField("reviewer_id")
    private Integer reviewerId;

    @TableField("review_comment")
    private String reviewComment;

    @TableField("disbursed_at")
    private LocalDateTime disbursedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
