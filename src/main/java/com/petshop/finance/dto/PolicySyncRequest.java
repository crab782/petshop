package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Accessors(chain = true)
public class PolicySyncRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String policyNumber;

    private Integer userId;

    private Integer petId;

    private String petName;

    private String petType;

    private String petBreed;

    private Integer petAge;

    private String insuranceCompany;

    private String productCode;

    private BigDecimal premium;

    private BigDecimal coverageAmount;

    private LocalDate startDate;

    private LocalDate endDate;

    private String beneficiary;

    private String contactPhone;

    private String contactEmail;
}
