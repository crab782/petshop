package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ServiceTemplateItemRequest {
    
    @NotBlank(message = "服务项名称不能为空")
    private String itemName;
    
    private String itemDescription;
    
    @NotNull(message = "价格调整不能为空")
    private BigDecimal priceAdjustment;
    
    @NotNull(message = "时长调整不能为空")
    private Integer durationAdjustment;
    
    private Integer isOptional;
    
    private Integer sortOrder;
    
    private String status;
}
