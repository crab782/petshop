package com.petshop.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class QualityCheckRequest {
    private String checkType;
    private List<Map<String, Object>> checkItems;
    private Map<String, Object> checkResult;
    private String issuesFound;
    private String improvementSuggestions;
    private Integer followUpRequired;
}
