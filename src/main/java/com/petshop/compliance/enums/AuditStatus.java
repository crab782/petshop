package com.petshop.compliance.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 审核状态枚举
 * 
 * 定义资质、内容等的审核状态流转
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Getter
@AllArgsConstructor
public enum AuditStatus {

    /**
     * 待提交
     */
    PENDING("PENDING", "待提交", "资料已保存，等待提交审核"),

    /**
     * 待初审
     */
    PRELIMINARY("PRELIMINARY", "待初审", "已提交，等待初审人员审核"),

    /**
     * 初审驳回
     */
    REPRELIMINARY("REPRELIMINARY", "初审驳回", "初审未通过，需要修改后重新提交"),

    /**
     * 审核通过
     */
    APPROVED("APPROVED", "审核通过", "审核通过，已生效"),

    /**
     * 审核驳回
     */
    REJECTED("REJECTED", "审核驳回", "审核未通过，需要重新提交");

    /**
     * 状态代码
     */
    private final String code;

    /**
     * 状态名称
     */
    private final String name;

    /**
     * 状态描述
     */
    private final String description;

    /**
     * 根据代码获取枚举
     *
     * @param code 状态代码
     * @return 审核状态枚举，不存在返回 null
     */
    public static AuditStatus fromCode(String code) {
        for (AuditStatus status : values()) {
            if (status.getCode().equals(code)) {
                return status;
            }
        }
        return null;
    }

    /**
     * 判断是否为待审核状态
     *
     * @param code 状态代码
     * @return true-待审核，false-已处理
     */
    public static boolean isPending(String code) {
        return PENDING.getCode().equals(code) || PRELIMINARY.getCode().equals(code);
    }

    /**
     * 判断是否为已通过状态
     *
     * @param code 状态代码
     * @return true-已通过，false-未通过
     */
    public static boolean isApproved(String code) {
        return APPROVED.getCode().equals(code);
    }

    /**
     * 判断是否为已驳回状态
     *
     * @param code 状态代码
     * @return true-已驳回，false-未驳回
     */
    public static boolean isRejected(String code) {
        return REPRELIMINARY.getCode().equals(code) || REJECTED.getCode().equals(code);
    }
}
