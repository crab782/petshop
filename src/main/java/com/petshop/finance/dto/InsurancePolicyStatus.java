package com.petshop.finance.dto;

/**
 * 保单状态枚举
 */
public enum InsurancePolicyStatus {

    PENDING("pending", "待生效"),
    ACTIVE("active", "生效中"),
    EXPIRED("expired", "已过期"),
    CANCELLED("cancelled", "已取消"),
    CLAIMED("claimed", "已理赔");

    private final String code;
    private final String description;

    InsurancePolicyStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public String getCode() {
        return code;
    }

    public String getDescription() {
        return description;
    }

    public static String getDescriptionByCode(String code) {
        for (InsurancePolicyStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status.getDescription();
            }
        }
        return "未知状态";
    }
}
