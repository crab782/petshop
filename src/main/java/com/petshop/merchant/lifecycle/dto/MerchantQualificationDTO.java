package com.petshop.merchant.lifecycle.dto;

import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 商户资质 DTO
 * 
 * 用于商户资质信息的传输和展示，包含资质的完整信息。
 */
@Data
@EqualsAndHashCode(callSuper = false)
public class MerchantQualificationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    private Long id;

    /**
     * 商户 ID
     */
    private Long merchantId;

    /**
     * 资质类型
     */
    private String qualificationType;

    /**
     * 资质名称
     */
    private String qualificationName;

    /**
     * 资质文件 URL
     */
    private String fileUrl;

    /**
     * OCR 识别数据（JSON格式）
     */
    private String ocrData;

    /**
     * 状态
     */
    private String status;

    /**
     * 状态描述
     */
    private String statusDescription;

    /**
     * 发证日期
     */
    private LocalDate issueDate;

    /**
     * 有效期至
     */
    private LocalDate expiryDate;

    /**
     * 审核时间
     */
    private LocalDateTime reviewTime;

    /**
     * 审核人 ID
     */
    private Long reviewerId;

    /**
     * 审核人姓名
     */
    private String reviewerName;

    /**
     * 审核备注
     */
    private String reviewComment;

    /**
     * 创建时间
     */
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    private LocalDateTime updatedTime;

    /**
     * 剩余天数（距到期时间）
     */
    private Long remainingDays;
}
