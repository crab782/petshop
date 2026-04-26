package com.petshop.dto.category;

import lombok.Data;

@Data
public class QualificationValidationRequest {

    private Integer merchantId;

    private String categoryType;

    private Integer categoryId;

    private String qualificationType;

    private String qualificationUrl;
}
