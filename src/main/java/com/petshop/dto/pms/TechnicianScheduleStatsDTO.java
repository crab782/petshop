package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TechnicianScheduleStatsDTO {
    private Integer totalSchedules;
    private BigDecimal totalWorkHours;
    private BigDecimal avgWorkHours;
    private BigDecimal utilizationRate;
    private TechnicianScheduleByDateDTO[] byDate;
    private TechnicianScheduleByTechnicianDTO[] byTechnician;
}
