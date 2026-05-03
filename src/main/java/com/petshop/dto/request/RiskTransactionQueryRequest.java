package com.petshop.dto.request;

import lombok.Data;

@Data
public class RiskTransactionQueryRequest {
    private Integer page;
    private Integer size;
    private String riskType;
    private String riskLevel;
    private String status;
    private String handleStatus;
    private String startTime;
    private String endTime;
    private String keyword;
}
