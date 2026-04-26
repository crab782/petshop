package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ServiceTemplateCopyRequest {
    
    @NotBlank(message = "新模板名称不能为空")
    private String newTemplateName;
    
    private String description;
}
