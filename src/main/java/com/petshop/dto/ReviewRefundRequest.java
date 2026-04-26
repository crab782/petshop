package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewRefundRequest {
    
    private Integer refundId;
    
    private String reviewResult;
    
    private String reviewReason;
    
    private String reviewResultDetail;
}
