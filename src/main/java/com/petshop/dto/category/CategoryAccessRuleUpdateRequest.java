package com.petshop.dto.category;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class CategoryAccessRuleUpdateRequest {

    private String ruleName;

    private String ruleDescription;

    private List<String> requiredMaterials;

    private Integer isMandatory;

    private Integer sortOrder;

    @NotBlank(message = "状态不能为空")
    private String status;
}
