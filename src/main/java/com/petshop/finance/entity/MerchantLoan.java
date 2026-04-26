package com.petshop.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 商户贷款实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_loan")
public class MerchantLoan implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("loan_no")
    private String loanNo;

    @TableField("application_id")
    private Integer applicationId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("loan_amount")
    private BigDecimal loanAmount;

    @TableField("period")
    private Integer period;

    @TableField("interest_rate")
    private BigDecimal interestRate;

    @TableField("total_repayment")
    private BigDecimal totalRepayment;

    @TableField("monthly_payment")
    private BigDecimal monthlyPayment;

    @TableField("first_payment_date")
    private LocalDate firstPaymentDate;

    @TableField("status")
    private String status;

    @TableField("disbursed_at")
    private LocalDateTime disbursedAt;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
