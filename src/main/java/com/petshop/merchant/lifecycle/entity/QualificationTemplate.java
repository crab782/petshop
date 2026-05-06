package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 资质模板实体
 * 
 * 用于定义不同类型商户需要提交的资质模板，包括资质类型、要求、是否必填等信息。
 * 支持按商户类型和业务类型分类管理。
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
    private Long id;

    /**
     * 商户类型（如：pet_food-宠物食品、pet_supplies-宠物用品、pet_service-宠物服务等）
     */
    @TableField("merchant_type")
    private String merchantType;

    /**
     * 资质类型（如：business_license-营业执照、food_license-食品经营许可证等）
     */
    @TableField("qualification_type")
    private String qualificationType;

    /**
     * 模板名称
     */
    @TableField("template_name")
    private String templateName;

    /**
     * 资质要求描述
     */
    @TableField("requirement")
    private String requirement;

    /**
     * 是否必填：true-必填，false-选填
     */
    @TableField("is_required")
    private Boolean isRequired = true;

    /**
     * 排序权重（数字越小越靠前）
     */
    @TableField("sort_order")
    private Integer sortOrder = 0;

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
