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
public class CheckInResultDTO {
    private Integer queueId;
    private Integer queueNumber;
    private Integer position;
    private Integer estimatedWaitMinutes;
    private String checkInType;
    private String message;
    private LocalDateTime checkInAt;
}
