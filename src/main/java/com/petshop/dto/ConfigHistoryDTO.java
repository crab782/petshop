package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ConfigHistoryDTO {
    
    private Long id;
    
    private Long configId;
    
    private String configKey;
    
    private String oldValue;
    
    private String newValue;
    
    private String changeType;
    
    private String changeReason;
    
    private LocalDateTime createdAt;
    
    private String createdBy;
}
