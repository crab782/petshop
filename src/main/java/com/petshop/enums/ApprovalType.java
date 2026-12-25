package com.petshop.enums;

import lombok.Getter;

/**
 * 审批类型枚举
 */
@Getter
public enum ApprovalType {
    /**
     * 请假审批
     */
    LEAVE("请假审批"),

    /**
     * 报销审批
     */
    REIMBURSE("报销审批"),

    /**
     * 采购审批
     */
    PURCHASE("采购审批"),

    /**
     * 订单审批
     */
    ORDER("订单审批"),

    /**
     * 权限审批
     */
    PERMISSION("权限审批");

    ApprovalType(String description) {
        this.description = description;
    }

    private final String description;
}
