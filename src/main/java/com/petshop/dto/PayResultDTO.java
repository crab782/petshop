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
public class PayResultDTO {
    private Integer appointmentId;
    private String transactionId;
    private String status;
    private BigDecimal amount;
    private LocalDateTime paidAt;
    private String payMethod;
    private String message;
}
