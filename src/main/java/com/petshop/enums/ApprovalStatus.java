package com.petshop.enums;

import lombok.Getter;

/**
 * 审批状态枚举
 */
@Getter
public enum ApprovalStatus {
    /**
     * 待审批
     */
    PENDING("待审批"),

    /**
     * 审批中
     */
    APPROVING("审批中"),

    /**
     * 已通过
     */
    APPROVED("已通过"),

    /**
     * 已拒绝
     */
    REJECTED("已拒绝"),

    /**
     * 已撤回
     */
    WITHDRAWN("已撤回");

    ApprovalStatus(String description) {
        this.description = description;
    }

    private final String description;
}
