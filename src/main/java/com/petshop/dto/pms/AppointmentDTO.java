package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
public class AppointmentDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer id;
    private Integer merchantId;
    private Integer userId;
    private String username;
    private String userPhone;
    private Integer petId;
    private String petName;
    private Integer serviceItemId;
    private String serviceItemName;
    private BigDecimal servicePrice;
    private Integer technicianId;
    private String technicianName;
    private String appointmentNo;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private Integer duration;
    private String status;
    private String source;
    private String channel;
    private BigDecimal totalAmount;
    private BigDecimal depositAmount;
    private BigDecimal paidAmount;
    private String notes;
    private String userRequirements;
    private String internalNotes;
    private Boolean reminderSent;
    private LocalDateTime reminderTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
