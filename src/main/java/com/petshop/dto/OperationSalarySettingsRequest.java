package com.petshop.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class OperationSalarySettingsRequest {
    
    @NotNull(message = "基本工资不能为空")
    private BigDecimal baseSalary;
    
    private BigDecimal performanceSalaryRatio = BigDecimal.ZERO;
    
    private BigDecimal socialSecurityRatio = BigDecimal.ZERO;
    
    private BigDecimal taxRatio = BigDecimal.ZERO;
}
