package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ConfigCenterDTO {
    
    private Long id;
    
    private String configKey;
    
    private String configValue;
    
    private String configType;
    
    private String description;
    
    private String module;
    
    private String status;
    
    private Integer version;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
    
    private String createdBy;
    
    private String updatedBy;
}
