package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class ClaimCallbackRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String claimNumber;

    private String externalClaimNo;

    private String policyNumber;

    private String status;

    private String statusDesc;

    private BigDecimal claimAmount;

    private BigDecimal approvedAmount;

    private BigDecimal paidAmount;

    private String rejectReason;

    private LocalDateTime callbackTime;

    private String sign;

    private String message;
}
