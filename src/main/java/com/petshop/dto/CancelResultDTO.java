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
public class CancelResultDTO {
    private Integer appointmentId;
    private String status;
    private BigDecimal refundAmount;
    private LocalDateTime cancelledAt;
    private String reason;
    private String message;
}
