package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 商户资质实体
 * 
 * 用于存储商户上传的资质信息，包括营业执照、许可证等证件。
 * 支持OCR识别、审核流程以及到期提醒功能。
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_qualification")
public class MerchantQualification implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商户 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 资质类型（如：business_license-营业执照、food_license-食品经营许可证等）
     */
    @TableField("qualification_type")
    private String qualificationType;

    /**
     * 资质名称
     */
    @TableField("qualification_name")
    private String qualificationName;

    /**
     * 资质文件 URL
     */
    @TableField("file_url")
    private String fileUrl;

    /**
     * OCR 识别数据（JSON格式）
     */
    @TableField("ocr_data")
    private String ocrData;

    /**
     * 状态：pending-待提交，submitted-已提交，reviewing-审核中，approved-已通过，rejected-已拒绝，expired-已过期
     */
    @TableField("status")
    private String status = "pending";

    /**
     * 发证日期
     */
    @TableField("issue_date")
    private LocalDate issueDate;

    /**
     * 有效期至
     */
    @TableField("expiry_date")
    private LocalDate expiryDate;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 审核人 ID
     */
    @TableField("reviewer_id")
    private Long reviewerId;

    /**
     * 审核备注
     */
    @TableField("review_comment")
    private String reviewComment;

    /**
     * 创建时间
     */
    @TableField(value = "created_time", fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    @TableField(value = "updated_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;
}
