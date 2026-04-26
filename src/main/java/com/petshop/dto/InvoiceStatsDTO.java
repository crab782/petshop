package com.petshop.dto;

import lombok.Data;

@Data
public class InvoiceStatsDTO {
    
    private Integer totalApplications;
    
    private Integer pendingApplications;
    
    private Integer approvedApplications;
    
    private Integer rejectedApplications;
    
    private Integer totalInvoices;
    
    private String totalAmount;
    
    private Double avgReviewTime;
}
