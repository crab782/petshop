package com.petshop.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class KolCommissionSettlementRequest {

    @NotNull(message = "结算金额不能为空")
    @Positive(message = "结算金额必须大于0")
    private BigDecimal settlementAmount;

    private String settlementMethod;

    private String bankAccount;

    private String bankName;

    private String accountHolder;

    private String remark;
}
