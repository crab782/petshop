package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateAppointmentRequest {
    private Integer serviceId;
    private Integer timeSlotId;
    private Integer petId;
    private String appointmentTime;
    private String remark;
    
    private String serviceType;
    private java.util.Map<String, Object> serviceRequirements;
    private Double distance;
    private String address;
    private String emergencyContact;
}
