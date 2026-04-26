package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 资质模板实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("qualification_template")
public class QualificationTemplate implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商户类型（如：餐饮、零售、服务等）
     */
    @TableField("merchant_type")
    private String merchantType;

    /**
     * 业务类型（如：线上、线下、混合）
     */
    @TableField("business_type")
    private String businessType;

    /**
     * 资质类型（如：营业执照、食品经营许可证等）
     */
    @TableField("qualification_type")
    private String qualificationType;

    /**
     * 资质名称
     */
    @TableField("qualification_name")
    private String qualificationName;

    /**
     * 是否必需：true-必需，false-可选
     */
    @TableField("required")
    private Boolean required = true;

    /**
     * 材料要求（JSON 格式，描述需要提交的材料）
     */
    @TableField("material_requirements")
    private String materialRequirements;

    /**
     * 审核标准（JSON 格式，描述审核的具体标准）
     */
    @TableField("review_standard")
    private String reviewStandard;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 排序（数字越小越靠前）
     */
    @TableField("sort_order")
    private Integer sortOrder = 0;

    /**
     * 是否启用
     */
    @TableField("is_enabled")
    private Boolean isEnabled = true;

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
    public String getMerchantType() { return merchantType; }
    public void setMerchantType(String merchantType) { this.merchantType = merchantType; }
    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }
    public String getQualificationType() { return qualificationType; }
    public void setQualificationType(String qualificationType) { this.qualificationType = qualificationType; }
    public String getQualificationName() { return qualificationName; }
    public void setQualificationName(String qualificationName) { this.qualificationName = qualificationName; }
    public Boolean getRequired() { return required; }
    public void setRequired(Boolean required) { this.required = required; }
    public String getMaterialRequirements() { return materialRequirements; }
    public void setMaterialRequirements(String materialRequirements) { this.materialRequirements = materialRequirements; }
    public String getReviewStandard() { return reviewStandard; }
    public void setReviewStandard(String reviewStandard) { this.reviewStandard = reviewStandard; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public Boolean getIsEnabled() { return isEnabled; }
    public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
