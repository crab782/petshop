package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TechnicianScheduleByDateDTO {
    private LocalDate date;
    private Integer totalSchedules;
    private BigDecimal totalWorkHours;
    private Integer technicianCount;
}
