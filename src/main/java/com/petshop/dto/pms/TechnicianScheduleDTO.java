package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TechnicianScheduleDTO {
    private Integer id;
    private Integer technicianId;
    private String technicianName;
    private LocalDate workDate;
    private String shiftType;
    private String startTime;
    private String endTime;
    private BigDecimal workHours;
    private String status;
    private LocalDateTime actualClockIn;
    private LocalDateTime actualClockOut;
    private String notes;
}
