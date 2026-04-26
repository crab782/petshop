package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
public class AppointmentExceptionRequest implements Serializable {
    private static final long serialVersionUID = 1L;

    private String exceptionType;
    private String description;
    private Integer handlerId;
    private String handleMethod;
    private String handleResult;
    private BigDecimal compensationAmount = BigDecimal.ZERO;
}
