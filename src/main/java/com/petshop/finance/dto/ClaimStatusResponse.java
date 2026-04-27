package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class ClaimStatusResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Boolean success;

    private String message;

    private String claimNumber;

    private String externalClaimNo;

    private String status;

    private BigDecimal claimAmount;

    private BigDecimal approvedAmount;

    private BigDecimal paidAmount;

    private LocalDateTime applyTime;

    private LocalDateTime approveTime;

    private LocalDateTime payTime;

    private String rejectReason;

    private LocalDateTime queryTime;

    private String errorCode;

    private String errorMsg;
}
