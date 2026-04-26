package com.petshop.dto.pms;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TechnicianLeaveCreateRequest {
    @NotNull(message = "技师 ID 不能为空")
    private Integer technicianId;

    @NotBlank(message = "请假类型不能为空")
    private String leaveType;

    @NotNull(message = "开始日期不能为空")
    private LocalDate startDate;

    @NotNull(message = "结束日期不能为空")
    private LocalDate endDate;

    @NotNull(message = "请假天数不能为空")
    private BigDecimal totalDays;

    @NotBlank(message = "请假原因不能为空")
    private String reason;
}
