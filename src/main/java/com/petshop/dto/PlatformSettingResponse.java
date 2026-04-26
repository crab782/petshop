package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * 平台设置响应 DTO
 */
@Data
public class PlatformSettingResponse {
    
    /**
     * 设置 ID
     */
    private Integer id;
    
    /**
     * 设置键
     */
    private String settingKey;
    
    /**
     * 设置值
     */
    private String settingValue;
    
    /**
     * 设置类型
     */
    private String settingType;
    
    /**
     * 设置分组
     */
    private String settingGroup;
    
    /**
     * 设置名称
     */
    private String settingName;
    
    /**
     * 设置描述
     */
    private String settingDescription;
    
    /**
     * 是否公开
     */
    private Boolean isPublic;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
