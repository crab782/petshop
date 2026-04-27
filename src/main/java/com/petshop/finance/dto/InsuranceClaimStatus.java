package com.petshop.finance.dto;

/**
 * 理赔状态枚举
 */
public enum InsuranceClaimStatus {

    SUBMITTED("submitted", "已提交"),
    UNDER_REVIEW("under_review", "审核中"),
    APPROVED("approved", "已批准"),
    REJECTED("rejected", "已拒绝"),
    PAID("paid", "已赔付");

    private final String code;
    private final String description;

    InsuranceClaimStatus(String code, String description) {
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
        for (InsuranceClaimStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status.getDescription();
            }
        }
        return "未知状态";
    }
}
