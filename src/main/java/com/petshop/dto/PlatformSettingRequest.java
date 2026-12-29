package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * 平台设置请求 DTO
 */
@Data
public class PlatformSettingRequest {
    
    /**
     * 设置键
     */
    @NotBlank(message = "设置键不能为空")
    private String settingKey;
    
    /**
     * 设置值
     */
    @NotBlank(message = "设置值不能为空")
    private String settingValue;
    
    /**
     * 设置类型：string, number, boolean, json
     */
    private String settingType;
    
    /**
     * 设置分组：basic, payment, notification, security, other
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
}
