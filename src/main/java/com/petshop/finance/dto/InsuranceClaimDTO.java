package com.petshop.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 保险理赔 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InsuranceClaimDTO {

    private Integer id;

    private String claimNumber;

    private Integer policyId;

    private String policyNumber;

    private Integer userId;

    private String userName;

    private Integer petId;

    private String petName;

    private BigDecimal claimAmount;

    private BigDecimal approvedAmount;

    private String reason;

    private String description;

    private String evidenceImages;

    private String medicalRecords;

    private String status;

    private String statusText;

    private LocalDateTime submittedAt;

    private LocalDateTime reviewedAt;

    private Integer reviewerId;

    private String reviewerName;

    private String reviewComment;

    private LocalDateTime paidAt;

    private String insuranceCompanyClaimNo;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
