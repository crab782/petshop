package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class OperationAttendanceDTO {
    private Integer id;
    private Integer userId;
    private String userName;
    private LocalDate attendanceDate;
    private LocalDateTime clockInTime;
    private LocalDateTime clockOutTime;
    private BigDecimal workHours;
    private String attendanceStatus;
    private String location;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
