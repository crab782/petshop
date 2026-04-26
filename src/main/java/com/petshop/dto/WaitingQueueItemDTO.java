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
public class WaitingQueueItemDTO {
    private Integer queueId;
    private Integer queueNumber;
    private Integer appointmentId;
    private String username;
    private String phone;
    private String petName;
    private String petType;
    private String serviceName;
    private LocalDateTime appointmentTime;
    private LocalDateTime checkInAt;
    private String status;
    private String checkInType;
}
