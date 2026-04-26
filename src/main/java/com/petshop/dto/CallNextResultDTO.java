package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CallNextResultDTO {
    private Integer queueId;
    private Integer queueNumber;
    private Integer appointmentId;
    private String username;
    private String phone;
    private String petName;
    private String petType;
    private String serviceName;
    private LocalDateTime appointmentTime;
    private String message;
    private Integer waitingCount;
}
