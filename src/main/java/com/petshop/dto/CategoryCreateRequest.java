package com.petshop.dto;

import lombok.Data;

@Data
public class CategoryCreateRequest {
    
    private String name;
    
    private String code;
    
    private Integer parentId;
    
    private Integer level;
    
    private String icon;
    
    private String description;
    
    private Integer sortOrder = 0;
    
    private Boolean enabled = true;
    
    private String specialRules;
    
    private String metadata;
}
