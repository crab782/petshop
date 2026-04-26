package com.petshop.entity.crm;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("crm_member_benefit")
public class CrmMemberBenefit implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("level_id")
    private Integer levelId;

    @TableField("benefit_type")
    private String benefitType;

    @TableField("benefit_name")
    private String benefitName;

    @TableField("benefit_value")
    private BigDecimal benefitValue;

    @TableField("description")
    private String description;

    @TableField("icon")
    private String icon;

    @TableField("status")
    private String status = "active";

    @TableField("sort_order")
    private Integer sortOrder;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
