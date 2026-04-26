package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class OperationSalaryCalculateRequest {
    
    @NotNull(message = "用户 ID 不能为空")
    private Integer userId;
    
    @NotBlank(message = "薪资月份不能为空")
    private String salaryMonth;
    
    @NotNull(message = "基本工资不能为空")
    private BigDecimal baseSalary;
    
    private BigDecimal performanceSalary = BigDecimal.ZERO;
    
    private BigDecimal bonus = BigDecimal.ZERO;
    
    private BigDecimal deduction = BigDecimal.ZERO;
    
    private BigDecimal socialSecurity = BigDecimal.ZERO;
    
    private BigDecimal tax = BigDecimal.ZERO;
    
    private String remark;
}
