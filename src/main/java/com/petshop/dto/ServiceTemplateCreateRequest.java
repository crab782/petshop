package com.petshop.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class ServiceTemplateCreateRequest {
    
    @NotBlank(message = "模板名称不能为空")
    private String templateName;
    
    @NotNull(message = "关联类目不能为空")
    private Integer categoryId;
    
    private String description;
    
    @DecimalMin(value = "0.00", message = "价格不能为负数")
    private BigDecimal basePrice;
    
    @Min(value = 1, message = "时长必须大于 0")
    private Integer baseDuration;
    
    @NotNull(message = "模板类型不能为空")
    private String templateType;
    
    private List<ServiceTemplateItemRequest> items;
}
