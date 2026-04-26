package com.petshop.dto;

import lombok.Data;

@Data
public class ReviewInvoiceApplicationRequest {
    private String status;
    private String rejectReason;
}
