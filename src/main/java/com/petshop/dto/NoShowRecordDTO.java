package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NoShowRecordDTO {
    private Integer id;
    private Integer userId;
    private Integer appointmentId;
    private LocalDateTime noShowAt;
    private String reason;
    private LocalDateTime createdAt;
    private String username;
    private String serviceName;
    private LocalDateTime appointmentTime;
}
