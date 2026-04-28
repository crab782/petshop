package com.petshop.dto.request;

import lombok.Data;

/**
 * 交易风险处理请求 DTO
 */
@Data
public class RiskTransactionHandleRequest {
    private Long id;
    private String handleType;
    private String handleResult;
    private String handleRemark;
    private Long handlerId;
}
