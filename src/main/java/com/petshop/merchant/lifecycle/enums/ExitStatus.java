package com.petshop.merchant.lifecycle.enums;

import lombok.Getter;

/**
 * 退出状态枚举
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Getter
public enum ExitStatus {
    
    /**
     * 申请中
     */
    APPLYING("APPLYING", "申请中"),
    
    /**
     * 审核中
     */
    REVIEWING("REVIEWING", "审核中"),
    
    /**
     * 已批准
     */
    APPROVED("APPROVED", "已批准"),
    
    /**
     * 结算中
     */
    SETTLING("SETTLING", "结算中"),
    
    /**
     * 已完成
     */
    COMPLETED("COMPLETED", "已完成"),
    
    /**
     * 已驳回
     */
    REJECTED("REJECTED", "已驳回");
    
    private final String code;
    private final String description;
    
    ExitStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    /**
     * 根据 code 获取枚举
     * 
     * @param code 枚举 code
     * @return ExitStatus 枚举
     */
    public static ExitStatus getByCode(String code) {
        for (ExitStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }
}
