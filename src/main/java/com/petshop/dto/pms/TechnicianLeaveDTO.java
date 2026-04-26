package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TechnicianLeaveDTO {
    private Integer id;
    private Integer technicianId;
    private String technicianName;
    private String leaveType;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal totalDays;
    private String reason;
    private Integer approverId;
    private String approveStatus;
    private LocalDateTime approveTime;
    private String remarks;
    private LocalDateTime createdAt;
}
