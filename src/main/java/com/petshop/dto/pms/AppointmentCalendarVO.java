package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Data
public class AppointmentCalendarVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private LocalDate date;
    private List<AppointmentDayData> appointments;

    @Data
    public static class AppointmentDayData {
        private Integer id;
        private String appointmentNo;
        private LocalTime appointmentTime;
        private Integer duration;
        private String status;
        private String customerName;
        private String petName;
        private String serviceItemName;
        private String technicianName;
        private Boolean hasConflict;
    }
}
