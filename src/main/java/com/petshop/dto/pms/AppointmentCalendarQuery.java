package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;

@Data
public class AppointmentCalendarQuery implements Serializable {
    private static final long serialVersionUID = 1L;

    private LocalDate startDate;
    private LocalDate endDate;

    private Integer technicianId;
    private String status;
}
