package com.petshop.dto;

import lombok.Data;

@Data
public class ServiceTemplateUsageStats {
    private Integer templateId;
    private String templateName;
    private Integer totalUsageCount;
    private Integer activeServiceCount;
    private Integer merchantCount;
    private String lastUsedTime;
}
