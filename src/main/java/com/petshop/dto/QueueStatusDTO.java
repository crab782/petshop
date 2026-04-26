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
public class QueueStatusDTO {
    private Integer queueId;
    private Integer queueNumber;
    private Integer position;
    private Integer estimatedWaitMinutes;
    private String status;
    private Integer currentServingNumber;
    private String checkInType;
    private LocalDateTime checkInAt;
    private LocalDateTime appointmentTime;
    private String serviceName;
    private String merchantName;
}
