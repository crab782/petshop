package com.petshop.dto;

import lombok.Data;

@Data
public class ProductReviewAuditRequest {
    private Integer reviewId;
    private String auditStatus;
    private String rejectReason;
}
