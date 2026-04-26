package com.petshop.dto.category;

import lombok.Data;

import java.util.List;

@Data
public class MerchantQualificationStatusDTO {

    private Integer categoryId;

    private String categoryName;

    private String categoryType;

    private Integer totalRules;

    private Integer compliantRules;

    private Integer nonCompliantRules;

    private Double complianceRate;

    private String status;

    private List<QualificationDetailDTO> qualifications;
}
