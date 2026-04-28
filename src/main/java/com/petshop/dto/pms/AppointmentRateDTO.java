package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 预约率 DTO
 */
@Data
public class AppointmentRateDTO {
    private String date;
    private Integer totalSlots;
    private Integer bookedSlots;
    private Integer availableSlots;
    private BigDecimal bookingRate;
    private BigDecimal utilizationRate;
}
