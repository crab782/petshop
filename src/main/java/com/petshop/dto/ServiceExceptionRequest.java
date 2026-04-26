package com.petshop.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ServiceExceptionRequest {
    private Integer recordId;
    private Integer appointmentId;
    private String exceptionType;
    private String description;
    private String severityLevel;
    private BigDecimal compensationAmount;
    private BigDecimal lossAmount;
}
