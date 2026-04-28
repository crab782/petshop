package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 预约监控 DTO
 */
@Data
public class AppointmentMonitorDTO {
    private Integer todayTotal;
    private Integer todayCompleted;
    private Integer todayCancelled;
    private Integer todayNoShow;
    private Integer waitingCount;
    private Integer inServiceCount;
    private BigDecimal avgWaitTime;
    private BigDecimal completionRate;
    private BigDecimal noShowRate;
}
