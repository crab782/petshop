package com.petshop.finance.dto;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 还款请求DTO
 */
@Data
public class RepayRequest {

    /**
     * 还款金额
     */
    private BigDecimal amount;

    /**
     * 还款期号
     */
    private Integer repaymentNo;
}
