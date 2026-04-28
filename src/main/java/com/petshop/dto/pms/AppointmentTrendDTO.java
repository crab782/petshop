package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 预约趋势 DTO
 */
@Data
public class AppointmentTrendDTO {
    private String date;
    private Integer appointmentCount;
    private Integer completedCount;
    private Integer cancelledCount;
    private BigDecimal completionRate;
    private BigDecimal growthRate;
}
