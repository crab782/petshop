package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class OperationSalaryDTO {
    private Integer id;
    private Integer userId;
    private String userName;
    private String salaryMonth;
    private BigDecimal baseSalary;
    private BigDecimal performanceSalary;
    private BigDecimal bonus;
    private BigDecimal deduction;
    private BigDecimal actualSalary;
    private BigDecimal socialSecurity;
    private BigDecimal tax;
    private LocalDate paymentDate;
    private String paymentStatus;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
