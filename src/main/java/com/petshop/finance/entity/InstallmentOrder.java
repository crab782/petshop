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
 * 分期订单实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("installment_order")
public class InstallmentOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_no")
    private String orderNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("product_order_id")
    private Integer productOrderId;

    @TableField("appointment_id")
    private Integer appointmentId;

    @TableField("plan_id")
    private Integer planId;

    @TableField("total_amount")
    private BigDecimal totalAmount;

    @TableField("down_payment")
    private BigDecimal downPayment;

    @TableField("loan_amount")
    private BigDecimal loanAmount;

    @TableField("periods")
    private Integer periods;

    @TableField("interest_rate")
    private BigDecimal interestRate;

    @TableField("total_interest")
    private BigDecimal totalInterest;

    @TableField("total_repayment")
    private BigDecimal totalRepayment;

    @TableField("monthly_payment")
    private BigDecimal monthlyPayment;

    @TableField("first_payment_date")
    private LocalDate firstPaymentDate;

    @TableField("status")
    private String status;

    @TableField("provider_order_no")
    private String providerOrderNo;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
