package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class TechnicianCreateRequest {
    @NotBlank(message = "员工编号不能为空")
    private String employeeNo;

    @NotBlank(message = "姓名不能为空")
    private String name;

    @NotBlank(message = "技师类型不能为空")
    private String technicianType;

    private String level;

    private String phone;
    private String email;
    private String avatar;
    private String bio;
    private List<String> specialization;
    private List<String> certificates;

    @NotBlank(message = "工作状态不能为空")
    private String workStatus;

    @NotNull(message = "入职日期不能为空")
    private LocalDate hireDate;

    private BigDecimal commissionRate;
    private BigDecimal baseSalary;
}
