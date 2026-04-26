package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 资质信息 DTO
 */
@Data
public class QualificationDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 资质 ID
     */
    private Integer id;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 资质类型：business_license/veterinary_license/other
     */
    private String qualificationType;

    /**
     * 资质名称
     */
    private String qualificationName;

    /**
     * 资质编号
     */
    private String qualificationNumber;

    /**
     * 资质图片 URL（多张，逗号分隔）
     */
    private String qualificationImages;

    /**
     * 发证机关
     */
    private String issuingAuthority;

    /**
     * 发证日期
     */
    private LocalDate issueDate;

    /**
     * 有效期至
     */
    private LocalDate expiryDate;

    /**
     * 审核状态：pending/approved/rejected
     */
    private String auditStatus;

    /**
     * 审核意见
     */
    private String auditRemark;

    /**
     * 审核时间
     */
    private LocalDateTime auditTime;

    /**
     * 是否过期
     */
    private Boolean isExpired;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
