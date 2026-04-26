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
 * 保险保单实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("insurance_policy")
public class InsurancePolicy implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("policy_number")
    private String policyNumber;

    @TableField("user_id")
    private Integer userId;

    @TableField("pet_id")
    private Integer petId;

    @TableField("product_id")
    private Integer productId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("order_id")
    private Integer orderId;

    @TableField("coverage_amount")
    private BigDecimal coverageAmount;

    @TableField("premium")
    private BigDecimal premium;

    @TableField("start_date")
    private LocalDate startDate;

    @TableField("end_date")
    private LocalDate endDate;

    @TableField("status")
    private String status;

    @TableField("insurance_company_order_no")
    private String insuranceCompanyOrderNo;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
