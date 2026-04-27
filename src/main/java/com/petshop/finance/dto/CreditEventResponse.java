package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class CreditEventResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Boolean success;

    private String message;

    private String idCard;

    private String eventType;

    private String referenceNo;

    private String status;

    private LocalDateTime submitTime;

    private String errorCode;

    private String errorMsg;
}
