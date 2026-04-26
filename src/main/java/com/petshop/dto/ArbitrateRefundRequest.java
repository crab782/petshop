package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArbitrateRefundRequest {
    
    private Integer refundId;
    
    private Integer arbitratorId;
    
    private String decisionResult;
    
    private String decisionReason;
    
    private String evidence;
}
