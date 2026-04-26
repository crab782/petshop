package com.petshop.dto.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class CategoryAccessRuleCreateRequest {

    @NotBlank(message = "类目类型不能为空")
    private String categoryType;

    @NotNull(message = "类目 ID 不能为空")
    private Integer categoryId;

    @NotBlank(message = "规则类型不能为空")
    private String ruleType;

    @NotBlank(message = "规则名称不能为空")
    private String ruleName;

    private String ruleDescription;

    private List<String> requiredMaterials;

    @NotNull(message = "是否必填不能为空")
    private Integer isMandatory;

    private Integer sortOrder = 0;

    private String status = "enabled";
}
