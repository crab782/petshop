package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefundApplicationRequest {
    
    private String orderType;
    
    private Integer orderId;
    
    private String refundType;
    
    private BigDecimal refundAmount;
    
    private String reasonType;
    
    private String reason;
    
    private String evidence;
    
    private String description;
    
    private String refundMethod;
}
