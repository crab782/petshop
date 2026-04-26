package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateAppointmentResultDTO {
    private Integer appointmentId;
    private String status;
    private BigDecimal totalPrice;
    private LocalDateTime appointmentTime;
    private String serviceName;
    private String merchantName;
    private LocalDateTime expireTime;
    private String message;
}
