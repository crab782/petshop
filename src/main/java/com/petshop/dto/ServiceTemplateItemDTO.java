package com.petshop.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ServiceTemplateItemDTO {
    private Integer id;
    private Integer templateId;
    private String itemName;
    private String itemDescription;
    private BigDecimal priceAdjustment;
    private Integer durationAdjustment;
    private Integer isOptional;
    private Integer sortOrder;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
