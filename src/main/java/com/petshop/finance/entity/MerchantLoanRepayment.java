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
 * 商户贷款还款记录实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_loan_repayment")
public class MerchantLoanRepayment implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("loan_id")
    private Integer loanId;

    @TableField("repayment_no")
    private Integer repaymentNo;

    @TableField("repayment_amount")
    private BigDecimal repaymentAmount;

    @TableField("principal")
    private BigDecimal principal;

    @TableField("interest")
    private BigDecimal interest;

    @TableField("due_date")
    private LocalDate dueDate;

    @TableField("paid_amount")
    private BigDecimal paidAmount;

    @TableField("paid_date")
    private LocalDate paidDate;

    @TableField("status")
    private String status;

    @TableField("overdue_days")
    private Integer overdueDays;

    @TableField("overdue_fee")
    private BigDecimal overdueFee;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
