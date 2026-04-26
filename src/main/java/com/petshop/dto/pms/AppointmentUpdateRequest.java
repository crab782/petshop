package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AppointmentUpdateRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer petId;
    private Integer technicianId;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private Integer duration;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private String notes;
    private String userRequirements;
    private String internalNotes;
}
