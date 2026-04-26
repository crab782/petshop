package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class TechnicianUpdateRequest {
    private String name;
    private String technicianType;
    private String level;
    private String phone;
    private String email;
    private String avatar;
    private String bio;
    private List<String> specialization;
    private List<String> certificates;
    private String workStatus;
    private LocalDate resignationDate;
    private BigDecimal commissionRate;
    private BigDecimal baseSalary;
}
