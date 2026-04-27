package com.petshop.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 保险保单 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InsurancePolicyDTO {

    private Integer id;

    private String policyNumber;

    private Integer userId;

    private String userName;

    private Integer petId;

    private String petName;

    private Integer productId;

    private String productName;

    private String productType;

    private Integer merchantId;

    private String merchantName;

    private Integer orderId;

    private BigDecimal coverageAmount;

    private BigDecimal premium;

    private LocalDate startDate;

    private LocalDate endDate;

    private String status;

    private String statusText;

    private String insuranceCompanyOrderNo;

    private String insuranceCompany;

    private Integer coveragePeriod;

    private Integer waitingPeriod;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
