package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class PolicyStatusResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Boolean success;

    private String message;

    private String policyNumber;

    private String externalPolicyNo;

    private String status;

    private BigDecimal premium;

    private BigDecimal coverageAmount;

    private BigDecimal usedAmount;

    private BigDecimal remainingAmount;

    private LocalDate startDate;

    private LocalDate endDate;

    private Integer claimCount;

    private LocalDateTime lastClaimTime;

    private LocalDateTime queryTime;

    private String errorCode;

    private String errorMsg;
}
