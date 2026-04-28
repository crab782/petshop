package com.petshop.dto.request;

import lombok.Data;

/**
 * 交易风险查询请求 DTO
 */
@Data
public class RiskTransactionQueryRequest {
    private Integer page;
    private Integer size;
    private String riskType;
    private String riskLevel;
    private String handleStatus;
    private String startTime;
    private String endTime;
    private String keyword;
}
