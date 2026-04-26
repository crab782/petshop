package com.petshop.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class ServiceTemplateUpdateRequest {
    
    private String templateName;
    
    private Integer categoryId;
    
    private String description;
    
    @DecimalMin(value = "0.00", message = "价格不能为负数")
    private BigDecimal basePrice;
    
    @Min(value = 1, message = "时长必须大于 0")
    private Integer baseDuration;
    
    private String templateType;
    
    private String status;
    
    private List<ServiceTemplateItemRequest> items;
}
