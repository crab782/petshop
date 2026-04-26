package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 申请状态枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum ApplicationStatus {
    
    /**
     * 待审核
     */
    PENDING("PENDING", "待审核"),
    
    /**
     * 审核中
     */
    REVIEWING("REVIEWING", "审核中"),
    
    /**
     * 已通过
     */
    APPROVED("APPROVED", "已通过"),
    
    /**
     * 已驳回
     */
    REJECTED("REJECTED", "已驳回"),
    
    /**
     * 已撤回
     */
    WITHDRAWN("WITHDRAWN", "已撤回");
    
    private final String code;
    private final String description;
    
    ApplicationStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return ApplicationStatus 枚举
     */
    public static ApplicationStatus getByCode(String code) {
        for (ApplicationStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }
}
