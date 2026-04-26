package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompleteResultDTO {
    private Integer queueId;
    private Integer queueNumber;
    private Integer appointmentId;
    private String message;
    private Integer waitingCount;
    private CallNextResultDTO nextCustomer;
}
