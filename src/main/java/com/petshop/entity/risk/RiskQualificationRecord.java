package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 资质记录实体
 * 用于记录商家、商品、服务的资质信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_qualification_record")
@Schema(description = "资质记录")
public class RiskQualificationRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 实体类型
     */
    @TableField("entity_type")
    @Schema(description = "实体类型：merchant/product/service")
    private String entityType;

    /**
     * 实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "实体 ID")
    private Integer entityId;

    /**
     * 资质类型
     */
    @TableField("qualification_type")
    @Schema(description = "资质类型：business_license/health_certificate/professional_cert/brand_auth/quality_cert/other")
    private String qualificationType;

    /**
     * 资质名称
     */
    @TableField("qualification_name")
    @Schema(description = "资质名称")
    private String qualificationName;

    /**
     * 资质编号
     */
    @TableField("qualification_number")
    @Schema(description = "资质编号")
    private String qualificationNumber;

    /**
     * 发证机构
     */
    @TableField("issuer")
    @Schema(description = "发证机构")
    private String issuer;

    /**
     * 发证日期
     */
    @TableField("issue_date")
    @Schema(description = "发证日期")
    private LocalDate issueDate;

    /**
     * 到期日期
     */
    @TableField("expiry_date")
    @Schema(description = "到期日期")
    private LocalDate expiryDate;

    /**
     * 资质图片（JSON）
     */
    @TableField("images")
    @Schema(description = "资质图片（JSON）")
    private String images;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/approved/rejected/expired/revoked")
    private String status;

    /**
     * 是否已验证
     */
    @TableField("verified")
    @Schema(description = "是否已验证")
    private Boolean verified;

    /**
     * 验证时间
     */
    @TableField("verified_at")
    @Schema(description = "验证时间")
    private LocalDateTime verifiedAt;

    /**
     * 验证人 ID
     */
    @TableField("verified_by")
    @Schema(description = "验证人 ID")
    private Integer verifiedBy;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
