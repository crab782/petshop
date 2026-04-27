package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class PolicyCallbackRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String policyNumber;

    private String externalPolicyNo;

    private String status;

    private String statusDesc;

    private BigDecimal premium;

    private BigDecimal coverageAmount;

    private LocalDateTime callbackTime;

    private String sign;

    private String message;
}
