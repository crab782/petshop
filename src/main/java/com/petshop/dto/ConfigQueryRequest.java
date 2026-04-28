package com.petshop.dto;

import lombok.Data;

@Data
public class ConfigQueryRequest {
    
    private String configKey;
    
    private String module;
    
    private String status;
    
    private String configType;
    
    private Integer pageNum = 1;
    
    private Integer pageSize = 10;
}
