package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 商户 KYC 认证实体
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
     * KYC 类型：individual-个人，enterprise-企业
     */
    @TableField("kyc_type")
    private String kycType;

    /**
     * KYC 状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @TableField("kyc_status")
    private String kycStatus = "pending";

    /**
     * 法人姓名
     */
    @TableField("legal_person_name")
    private String legalPersonName;

    /**
     * 法人身份证号
     */
    @TableField("legal_person_id_card")
    private String legalPersonIdCard;

    /**
     * 法人身份证正面照片 URL
     */
    @TableField("legal_person_id_card_front")
    private String legalPersonIdCardFront;

    /**
     * 法人身份证反面照片 URL
     */
    @TableField("legal_person_id_card_back")
    private String legalPersonIdCardBack;

    /**
     * 法人人脸照片 URL
     */
    @TableField("legal_person_face_photo")
    private String legalPersonFacePhoto;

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
     * 联系电话
     */
    @TableField("contact_phone")
    private String contactPhone;

    /**
     * 联系邮箱
     */
    @TableField("contact_email")
    private String contactEmail;

    /**
     * 联系地址
     */
    @TableField("contact_address")
    private String contactAddress;

    /**
     * 审核状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @TableField("review_status")
    private String reviewStatus = "pending";

    /**
     * 审核备注
     */
    @TableField("review_remark")
    private String reviewRemark;

    /**
     * 审核时间
     */
    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    /**
     * 审核人 ID
     */
    @TableField("reviewed_by")
    private Integer reviewedBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public String getKycType() { return kycType; }
    public void setKycType(String kycType) { this.kycType = kycType; }
    public String getKycStatus() { return kycStatus; }
    public void setKycStatus(String kycStatus) { this.kycStatus = kycStatus; }
    public String getLegalPersonName() { return legalPersonName; }
    public void setLegalPersonName(String legalPersonName) { this.legalPersonName = legalPersonName; }
    public String getLegalPersonIdCard() { return legalPersonIdCard; }
    public void setLegalPersonIdCard(String legalPersonIdCard) { this.legalPersonIdCard = legalPersonIdCard; }
    public String getLegalPersonIdCardFront() { return legalPersonIdCardFront; }
    public void setLegalPersonIdCardFront(String legalPersonIdCardFront) { this.legalPersonIdCardFront = legalPersonIdCardFront; }
    public String getLegalPersonIdCardBack() { return legalPersonIdCardBack; }
    public void setLegalPersonIdCardBack(String legalPersonIdCardBack) { this.legalPersonIdCardBack = legalPersonIdCardBack; }
    public String getLegalPersonFacePhoto() { return legalPersonFacePhoto; }
    public void setLegalPersonFacePhoto(String legalPersonFacePhoto) { this.legalPersonFacePhoto = legalPersonFacePhoto; }
    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }
    public String getBankAccount() { return bankAccount; }
    public void setBankAccount(String bankAccount) { this.bankAccount = bankAccount; }
    public String getBankAccountName() { return bankAccountName; }
    public void setBankAccountName(String bankAccountName) { this.bankAccountName = bankAccountName; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getContactAddress() { return contactAddress; }
    public void setContactAddress(String contactAddress) { this.contactAddress = contactAddress; }
    public String getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }
    public String getReviewRemark() { return reviewRemark; }
    public void setReviewRemark(String reviewRemark) { this.reviewRemark = reviewRemark; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public Integer getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(Integer reviewedBy) { this.reviewedBy = reviewedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
