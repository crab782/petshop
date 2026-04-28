package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ConfigItemRequest {
    
    @NotBlank(message = "配置键不能为空")
    private String configKey;
    
    @NotBlank(message = "配置值不能为空")
    private String configValue;
    
    private String configType;
    
    private String description;
    
    private String module;
    
    private String status;
    
    private String changeReason;
}
