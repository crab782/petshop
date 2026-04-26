package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TechnicianCommissionCreateRequest {
    @NotNull(message = "技师 ID 不能为空")
    private Integer technicianId;

    @NotBlank(message = "结算周期不能为空")
    private String settlementPeriod;

    @NotNull(message = "结算日期不能为空")
    private LocalDate settlementDate;

    @NotNull(message = "总服务次数不能为空")
    private Integer totalServices;

    @NotNull(message = "总营收不能为空")
    private BigDecimal totalRevenue;

    private BigDecimal baseCommission;
    private BigDecimal bonusCommission;
    private BigDecimal deduction;

    @NotBlank(message = "支付状态不能为空")
    private String paymentStatus;
}
