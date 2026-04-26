package com.petshop.dto.category;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class QualificationValidationResult {

    private Boolean passed;

    private String message;

    private List<Map<String, Object>> missingQualifications;

    private List<Map<String, Object>> validQualifications;

    private Integer totalRules;

    private Integer compliantRules;

    private Integer nonCompliantRules;
}
