package com.petshop.dto.pms;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ExceptionInfoVO implements Serializable {
    private static final long serialVersionUID = 1L;

    private Integer id;
    private Integer appointmentId;
    private String appointmentNo;
    private String exceptionType;
    private String description;
    private Integer handlerId;
    private String handlerName;
    private String handleMethod;
    private String handleResult;
    private BigDecimal compensationAmount;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
