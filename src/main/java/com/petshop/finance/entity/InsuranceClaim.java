package com.petshop.finance.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 保险理赔实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("insurance_claim")
public class InsuranceClaim implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("claim_number")
    private String claimNumber;

    @TableField("policy_id")
    private Integer policyId;

    @TableField("user_id")
    private Integer userId;

    @TableField("claim_amount")
    private BigDecimal claimAmount;

    @TableField("approved_amount")
    private BigDecimal approvedAmount;

    @TableField("reason")
    private String reason;

    @TableField("description")
    private String description;

    @TableField("evidence_images")
    private String evidenceImages;

    @TableField("medical_records")
    private String medicalRecords;

    @TableField("status")
    private String status;

    @TableField("submitted_at")
    private LocalDateTime submittedAt;

    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    @TableField("reviewer_id")
    private Integer reviewerId;

    @TableField("review_comment")
    private String reviewComment;

    @TableField("paid_at")
    private LocalDateTime paidAt;

    @TableField("insurance_company_claim_no")
    private String insuranceCompanyClaimNo;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
