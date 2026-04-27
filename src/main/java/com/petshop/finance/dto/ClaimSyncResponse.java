package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class ClaimSyncResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Boolean success;

    private String message;

    private String claimNumber;

    private String externalClaimNo;

    private String status;

    private BigDecimal approvedAmount;

    private LocalDateTime syncTime;

    private String errorCode;

    private String errorMsg;
}
