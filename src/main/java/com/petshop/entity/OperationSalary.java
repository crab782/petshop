package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("operation_salary")
public class OperationSalary implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("salary_month")
    private String salaryMonth;

    @TableField("base_salary")
    private BigDecimal baseSalary;

    @TableField("performance_salary")
    private BigDecimal performanceSalary;

    @TableField("bonus")
    private BigDecimal bonus;

    @TableField("deduction")
    private BigDecimal deduction;

    @TableField("actual_salary")
    private BigDecimal actualSalary;

    @TableField("social_security")
    private BigDecimal socialSecurity;

    @TableField("tax")
    private BigDecimal tax;

    @TableField("payment_date")
    private LocalDate paymentDate;

    @TableField("payment_status")
    private String paymentStatus;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private OperationUser user;
}
