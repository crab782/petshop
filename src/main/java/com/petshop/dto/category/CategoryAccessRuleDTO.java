package com.petshop.dto.category;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class CategoryAccessRuleDTO {

    private Integer id;

    private String categoryType;

    private Integer categoryId;

    private String categoryName;

    private String ruleType;

    private String ruleName;

    private String ruleDescription;

    private List<String> requiredMaterials;

    private Integer isMandatory;

    private Integer sortOrder;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
