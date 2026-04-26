package com.petshop.dto.pms;

import lombok.Data;

/**
 * 预约统计 DTO
 */
@Data
public class AppointmentStatisticsDTO {
    private Long totalAppointments;
    private Long confirmedAppointments;
    private Long pendingAppointments;
    private Long cancelledAppointments;
    private Long completedAppointments;
    private Double confirmationRate;
}
