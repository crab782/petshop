package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class TechnicianScheduleByTechnicianDTO {
    private Integer technicianId;
    private String technicianName;
    private Integer totalSchedules;
    private BigDecimal totalWorkHours;
    private BigDecimal avgWorkHours;
    private BigDecimal utilizationRate;
}
