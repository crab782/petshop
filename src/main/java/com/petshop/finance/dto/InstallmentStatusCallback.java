package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Accessors(chain = true)
public class InstallmentStatusCallback implements Serializable {

    private static final long serialVersionUID = 1L;

    private String installmentNo;

    private String externalInstallmentNo;

    private String status;

    private String statusDesc;

    private LocalDateTime callbackTime;

    private String sign;

    private String message;
}
