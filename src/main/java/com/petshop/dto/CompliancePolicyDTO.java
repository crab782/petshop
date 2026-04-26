package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CompliancePolicyDTO {

    private Integer id;

    private String policyType;

    private String policyName;

    private String policyContent;

    private String version;

    private String summary;

    private Boolean required;

    private Integer sortOrder;

    private LocalDateTime effectiveDate;

    private LocalDateTime expiryDate;

    private LocalDateTime publishedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
