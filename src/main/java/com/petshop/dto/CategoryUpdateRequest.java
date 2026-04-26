package com.petshop.dto;

import lombok.Data;

@Data
public class CategoryUpdateRequest {
    
    private String name;
    
    private String code;
    
    private Integer parentId;
    
    private Integer level;
    
    private String icon;
    
    private String description;
    
    private Integer sortOrder;
    
    private Boolean enabled;
    
    private String specialRules;
    
    private String metadata;
}
