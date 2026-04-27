package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class CreditEventRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String idCard;

    private String name;

    private String eventType;

    private String eventDesc;

    private BigDecimal amount;

    private String institution;

    private String referenceNo;

    private LocalDateTime eventTime;

    private String consentToken;
}
