package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺员工绩效考核表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_employee_performance")
public class ShopEmployeePerformance implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("employee_id")
    private Long employeeId;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("assessment_month")
    @JsonFormat(pattern = "yyyy-MM")
    private LocalDateTime assessmentMonth;

    @TableField("performance_score")
    private Double performanceScore;

    @TableField("performance_level")
    private String performanceLevel;

    @TableField("base_salary")
    private BigDecimal baseSalary;

    @TableField("performance_salary")
    private BigDecimal performanceSalary;

    @TableField("bonus")
    private BigDecimal bonus;

    @TableField("deduction")
    private BigDecimal deduction;

    @TableField("total_salary")
    private BigDecimal totalSalary;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
