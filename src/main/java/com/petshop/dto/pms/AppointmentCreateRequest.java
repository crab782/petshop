package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AppointmentCreateRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer userId;
    private Integer petId;
    private Integer serviceItemId;
    private Integer technicianId;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private Integer duration = 60;
    private String appointmentNo;
    private BigDecimal totalAmount;
    private BigDecimal depositAmount = BigDecimal.ZERO;
    private String source = "app";
    private String channel;
    private String notes;
    private String userRequirements;
}
