package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 商户 KYC 认证实体
 * 用于记录商户实名认证的完整信息
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_kyc")
public class MerchantKYC implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商户 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * KYC 类型：legal-法人认证，operator-运营管理员认证，vet-兽医认证
     */
    @TableField("kyc_type")
    private String kycType;

    /**
     * 法人姓名
     */
    @TableField("legal_name")
    private String legalName;

    /**
     * 身份证号码
     */
    @TableField("id_card_number")
    private String idCardNumber;

    /**
     * 身份证正面照片 URL
     */
    @TableField("id_card_front")
    private String idCardFront;

    /**
     * 身份证反面照片 URL
     */
    @TableField("id_card_back")
    private String idCardBack;

    /**
     * 人脸照片 URL
     */
    @TableField("face_photo")
    private String facePhoto;

    /**
     * 银行名称
     */
    @TableField("bank_name")
    private String bankName;

    /**
     * 银行账号
     */
    @TableField("bank_account")
    private String bankAccount;

    /**
     * 银行账户名称
     */
    @TableField("bank_account_name")
    private String bankAccountName;

    /**
     * 认证状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @TableField("status")
    private String status = "pending";

    /**
     * 提交时间
     */
    @TableField("submission_time")
    private LocalDateTime submissionTime;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 审核人 ID
     */
    @TableField("reviewer_id")
    private Integer reviewerId;

    /**
     * 审核备注
     */
    @TableField("review_comment")
    private String reviewComment;

    /**
     * 拒绝原因
     */
    @TableField("rejection_reason")
    private String rejectionReason;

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
