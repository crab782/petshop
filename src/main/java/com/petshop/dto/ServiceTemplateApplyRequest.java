package com.petshop.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ServiceTemplateApplyRequest {
    
    @NotNull(message = "服务名称不能为空")
    private String serviceName;
    
    private String description;
    
    private BigDecimal price;
    
    private Integer duration;
    
    private String notes;
}
