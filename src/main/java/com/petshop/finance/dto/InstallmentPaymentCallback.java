package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class InstallmentPaymentCallback implements Serializable {

    private static final long serialVersionUID = 1L;

    private String installmentNo;

    private String externalInstallmentNo;

    private Integer period;

    private String paymentStatus;

    private BigDecimal paidAmount;

    private String transactionNo;

    private LocalDateTime paymentTime;

    private String sign;

    private String message;
}
